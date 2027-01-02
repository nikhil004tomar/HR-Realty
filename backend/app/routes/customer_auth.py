import asyncio
import hashlib
import hmac
import re
import secrets
import smtplib
from datetime import datetime, timedelta, timezone
from email.message import EmailMessage

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import desc, func, or_, select
from sqlalchemy.orm import Session

from ..auth import (
    create_customer_access_token,
    get_current_admin,
    get_current_customer,
    hash_password,
    verify_password,
)
from ..database import get_db, settings
from ..models import (
    Admin,
    ChannelPartner,
    Customer,
    CustomerOTP,
    Inquiry,
    SellProperty,
)
from ..schemas import (
    CustomerAdminDetailResponse,
    CustomerAdminListItemResponse,
    CustomerAdminUpdate,
    CustomerChangePassword,
    CustomerForgotPassword,
    CustomerLogin,
    CustomerOTPDispatchResponse,
    CustomerOTPRequest,
    CustomerOTPVerify,
    CustomerProfileUpdate,
    CustomerRegister,
    CustomerResetPassword,
    CustomerResponse,
    CustomerTokenResponse,
)

router = APIRouter(
    prefix="/api/customer-auth",
    tags=["Customer Authentication"],
)

EMAIL_REGEX = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
MAX_OTP_ATTEMPTS = 5


# ============================================================
# HELPERS
# ============================================================

def _normalize_email(email: str) -> str:
    return email.strip().lower()


def _normalize_phone(phone: str | None) -> str | None:
    if not phone:
        return None
    cleaned = re.sub(r"[\s\-()]+", "", phone.strip())
    return cleaned or None


def _validate_password(password: str) -> None:
    if len(password) < 6:
        raise HTTPException(
            status_code=400,
            detail="Password must be at least 6 characters long.",
        )
    if len(password.encode("utf-8")) > 72:
        raise HTTPException(
            status_code=400,
            detail="Password must be 72 bytes or fewer.",
        )


def _find_customer_by_identifier(
    db: Session,
    identifier: str,
) -> Customer | None:
    raw = identifier.strip()
    if not raw:
        return None

    email_candidate = _normalize_email(raw)
    phone_candidate = _normalize_phone(raw)

    conditions = [Customer.email == email_candidate]
    if phone_candidate:
        conditions.append(Customer.phone == phone_candidate)

    return db.scalar(select(Customer).where(or_(*conditions)))


def _hash_otp(identifier: str, purpose: str, otp: str) -> str:
    secret = settings.JWT_SECRET_KEY.encode("utf-8")
    payload = f"{identifier}:{purpose}:{otp}".encode("utf-8")
    return hmac.new(secret, payload, hashlib.sha256).hexdigest()


def _smtp_configured() -> bool:
    return bool(
        settings.SMTP_HOST.strip()
        and settings.SMTP_USER.strip()
        and settings.SMTP_PASSWORD.strip()
    )


def _send_email_sync(recipient: str, otp: str, purpose: str) -> None:
    purpose_labels = {
        "register": "Verify your HR Realty International account",
        "login": "Your HR Realty International Login OTP",
        "reset_password": "Reset your HR Realty International password",
        "verify_email": "Verify your HR Realty International email",
    }
    subject = purpose_labels.get(purpose, "Your HR Realty OTP Code")
    from_addr = settings.SMTP_FROM_EMAIL.strip() or settings.SMTP_USER.strip()

    msg = EmailMessage()
    msg["Subject"] = subject
    msg["From"] = from_addr
    msg["To"] = recipient
    msg.set_content(
        f"Hello,\n\n"
        f"Your one-time verification code is: {otp}\n\n"
        f"This code expires in {settings.OTP_EXPIRE_MINUTES} minutes. "
        f"If you did not request this, please ignore this message.\n\n"
        f"— HR Realty International"
    )
    msg.add_alternative(
        f"""
        <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden;">
          <div style="background: #043927; padding: 20px 24px; color: #ffffff;">
            <p style="margin: 0; font-size: 11px; letter-spacing: 2px; text-transform: uppercase; color: #C9A45C;">HR Realty International</p>
            <h2 style="margin: 6px 0 0; font-size: 20px;">{subject}</h2>
          </div>
          <div style="padding: 24px; background: #ffffff; color: #111827;">
            <p style="margin: 0 0 16px; font-size: 14px; line-height: 1.6;">Use the verification code below to complete your request:</p>
            <div style="text-align: center; margin: 24px 0;">
              <span style="display: inline-block; padding: 12px 28px; font-size: 28px; font-weight: bold; letter-spacing: 8px; color: #043927; background: #f3f4f6; border: 1px solid #C9A45C; border-radius: 10px;">{otp}</span>
            </div>
            <p style="margin: 0; font-size: 12px; color: #6b7280;">This code expires in {settings.OTP_EXPIRE_MINUTES} minutes. Never share your OTP with anyone.</p>
          </div>
        </div>
        """,
        subtype="html",
    )

    with smtplib.SMTP(settings.SMTP_HOST.strip(), settings.SMTP_PORT, timeout=12) as server:
        if settings.SMTP_USE_TLS:
            server.starttls()
        server.login(settings.SMTP_USER.strip(), settings.SMTP_PASSWORD)
        server.send_message(msg)


async def _issue_and_dispatch_otp(
    db: Session,
    customer: Customer,
    purpose: str,
    enforce_cooldown: bool = False,
) -> tuple[str, str, str | None]:
    identifier = customer.email
    now = datetime.now(timezone.utc).replace(tzinfo=None)

    if enforce_cooldown:
        latest = db.scalar(
            select(CustomerOTP)
            .where(
                CustomerOTP.identifier == identifier,
                CustomerOTP.purpose == purpose,
                CustomerOTP.is_used.is_(False),
            )
            .order_by(desc(CustomerOTP.created_at))
        )
        if latest:
            elapsed = (now - latest.created_at).total_seconds()
            remaining = int(settings.OTP_RESEND_COOLDOWN_SECONDS - elapsed)
            if remaining > 0:
                raise HTTPException(
                    status_code=429,
                    detail=f"Please wait {remaining}s before requesting another OTP.",
                )

    # Invalidate previous unused OTPs for this identifier + purpose
    previous_otps = db.scalars(
        select(CustomerOTP).where(
            CustomerOTP.identifier == identifier,
            CustomerOTP.purpose == purpose,
            CustomerOTP.is_used.is_(False),
        )
    ).all()
    for prev in previous_otps:
        prev.is_used = True

    otp_code = f"{secrets.randbelow(900000) + 100000}"
    otp_record = CustomerOTP(
        customer_id=customer.id,
        identifier=identifier,
        purpose=purpose,
        otp_hash=_hash_otp(identifier, purpose, otp_code),
        attempts=0,
        is_used=False,
        expires_at=now + timedelta(minutes=settings.OTP_EXPIRE_MINUTES),
    )
    db.add(otp_record)
    db.commit()

    delivery_channel = "preview"
    dev_otp: str | None = otp_code if settings.OTP_DEV_FALLBACK else None

    if _smtp_configured():
        try:
            await asyncio.to_thread(_send_email_sync, customer.email, otp_code, purpose)
            delivery_channel = "email"
            dev_otp = None
        except Exception as exc:
            print(f"[CustomerAuth] SMTP send failed, falling back to preview mode: {exc}")
            if not settings.OTP_DEV_FALLBACK:
                raise HTTPException(
                    status_code=502,
                    detail="Unable to send verification email right now.",
                )

    return identifier, delivery_channel, dev_otp


def _verify_otp_record(
    db: Session,
    customer: Customer,
    otp_code: str,
    purpose: str,
) -> None:
    clean_otp = otp_code.strip()
    if not re.fullmatch(r"\d{6}", clean_otp):
        raise HTTPException(
            status_code=400,
            detail="Please enter a valid 6-digit OTP code.",
        )

    record = db.scalar(
        select(CustomerOTP)
        .where(
            CustomerOTP.identifier == customer.email,
            CustomerOTP.purpose == purpose,
            CustomerOTP.is_used.is_(False),
        )
        .order_by(desc(CustomerOTP.created_at))
    )

    if not record:
        raise HTTPException(
            status_code=400,
            detail="No active OTP found. Please request a new code.",
        )

    now = datetime.now(timezone.utc).replace(tzinfo=None)
    if record.expires_at < now:
        record.is_used = True
        db.commit()
        raise HTTPException(
            status_code=400,
            detail="OTP has expired. Please request a new code.",
        )

    if record.attempts >= MAX_OTP_ATTEMPTS:
        record.is_used = True
        db.commit()
        raise HTTPException(
            status_code=429,
            detail="Too many failed attempts. Please request a new OTP.",
        )

    expected_hash = _hash_otp(customer.email, purpose, clean_otp)
    if not hmac.compare_digest(record.otp_hash, expected_hash):
        record.attempts += 1
        if record.attempts >= MAX_OTP_ATTEMPTS:
            record.is_used = True
        db.commit()
        remaining = max(0, MAX_OTP_ATTEMPTS - record.attempts)
        raise HTTPException(
            status_code=400,
            detail=(
                "Incorrect OTP code."
                if remaining > 0
                else "Incorrect OTP. Maximum attempts reached; request a new OTP."
            ),
        )

    record.is_used = True
    db.commit()


# ============================================================
# REGISTER CUSTOMER + SEND OTP
# ============================================================

@router.post(
    "/register",
    response_model=CustomerOTPDispatchResponse,
    status_code=status.HTTP_201_CREATED,
)
async def register_customer(
    payload: CustomerRegister,
    db: Session = Depends(get_db),
):
    full_name = payload.full_name.strip()
    if len(full_name) < 2:
        raise HTTPException(
            status_code=400,
            detail="Full name must be at least 2 characters.",
        )

    email = _normalize_email(payload.email)
    if not EMAIL_REGEX.match(email):
        raise HTTPException(
            status_code=400,
            detail="Please provide a valid email address.",
        )

    phone = _normalize_phone(payload.phone)
    if phone and len(re.sub(r"\D", "", phone)) < 8:
        raise HTTPException(
            status_code=400,
            detail="Please provide a valid phone number.",
        )

    _validate_password(payload.password)

    existing_by_email = db.scalar(select(Customer).where(Customer.email == email))
    if existing_by_email and existing_by_email.is_verified:
        raise HTTPException(
            status_code=409,
            detail="An account with this email already exists. Please sign in.",
        )

    if phone:
        existing_by_phone = db.scalar(select(Customer).where(Customer.phone == phone))
        if existing_by_phone and (
            not existing_by_email or existing_by_phone.id != existing_by_email.id
        ):
            raise HTTPException(
                status_code=409,
                detail="This phone number is already registered with another account.",
            )

    city = payload.city.strip() if payload.city and payload.city.strip() else None

    if existing_by_email and not existing_by_email.is_verified:
        existing_by_email.full_name = full_name
        existing_by_email.phone = phone
        existing_by_email.city = city
        existing_by_email.password_hash = hash_password(payload.password)
        db.commit()
        db.refresh(existing_by_email)
        customer = existing_by_email
    else:
        customer = Customer(
            full_name=full_name,
            email=email,
            phone=phone,
            city=city,
            password_hash=hash_password(payload.password),
            is_verified=False,
            is_active=True,
        )
        db.add(customer)
        db.commit()
        db.refresh(customer)

    identifier, delivery_channel, dev_otp = await _issue_and_dispatch_otp(
        db=db,
        customer=customer,
        purpose="register",
        enforce_cooldown=False,
    )

    return {
        "message": (
            f"Verification OTP sent to {identifier}."
            if delivery_channel == "email"
            else f"Account created! Enter the 6-digit OTP to verify {identifier}."
        ),
        "identifier": identifier,
        "purpose": "register",
        "expires_in_minutes": settings.OTP_EXPIRE_MINUTES,
        "delivery_channel": delivery_channel,
        "dev_otp": dev_otp,
    }


# ============================================================
# VERIFY OTP (REGISTRATION / OTP LOGIN / EMAIL VERIFY)
# ============================================================

@router.post(
    "/verify-otp",
    response_model=CustomerTokenResponse,
)
def verify_customer_otp(
    payload: CustomerOTPVerify,
    db: Session = Depends(get_db),
):
    customer = _find_customer_by_identifier(db, payload.identifier)
    if not customer:
        raise HTTPException(
            status_code=404,
            detail="No customer account found for that email or phone.",
        )

    if not customer.is_active:
        raise HTTPException(
            status_code=403,
            detail="Customer account is disabled.",
        )

    _verify_otp_record(db, customer, payload.otp, payload.purpose)

    customer.is_verified = True
    customer.last_login_at = datetime.now(timezone.utc).replace(tzinfo=None)
    db.commit()
    db.refresh(customer)

    token = create_customer_access_token(customer.id, customer.email)
    return {
        "access_token": token,
        "token_type": "bearer",
        "customer": customer,
    }


# ============================================================
# RESEND OTP
# ============================================================

@router.post(
    "/resend-otp",
    response_model=CustomerOTPDispatchResponse,
)
async def resend_customer_otp(
    payload: CustomerOTPRequest,
    db: Session = Depends(get_db),
):
    customer = _find_customer_by_identifier(db, payload.identifier)
    if not customer:
        raise HTTPException(
            status_code=404,
            detail="No account found with that email or phone.",
        )

    if not customer.is_active:
        raise HTTPException(
            status_code=403,
            detail="Customer account is disabled.",
        )

    identifier, delivery_channel, dev_otp = await _issue_and_dispatch_otp(
        db=db,
        customer=customer,
        purpose=payload.purpose,
        enforce_cooldown=True,
    )

    return {
        "message": (
            f"A fresh OTP has been sent to {identifier}."
            if delivery_channel == "email"
            else f"New 6-digit OTP generated for {identifier}."
        ),
        "identifier": identifier,
        "purpose": payload.purpose,
        "expires_in_minutes": settings.OTP_EXPIRE_MINUTES,
        "delivery_channel": delivery_channel,
        "dev_otp": dev_otp,
    }


# ============================================================
# PASSWORD LOGIN
# ============================================================

@router.post(
    "/login",
    response_model=CustomerTokenResponse,
)
def login_customer(
    payload: CustomerLogin,
    db: Session = Depends(get_db),
):
    customer = _find_customer_by_identifier(db, payload.identifier)
    if not customer or not verify_password(payload.password, customer.password_hash):
        raise HTTPException(
            status_code=401,
            detail="Invalid email/phone or password.",
        )

    if not customer.is_active:
        raise HTTPException(
            status_code=403,
            detail="Your account has been disabled. Please contact support.",
        )

    if not customer.is_verified:
        raise HTTPException(
            status_code=403,
            detail="Please verify your email with OTP before signing in.",
        )

    customer.last_login_at = datetime.now(timezone.utc).replace(tzinfo=None)
    db.commit()
    db.refresh(customer)

    token = create_customer_access_token(customer.id, customer.email)
    return {
        "access_token": token,
        "token_type": "bearer",
        "customer": customer,
    }


# ============================================================
# REQUEST PASSWORDLESS LOGIN OTP
# ============================================================

@router.post(
    "/login-otp/request",
    response_model=CustomerOTPDispatchResponse,
)
async def request_login_otp(
    payload: CustomerOTPRequest,
    db: Session = Depends(get_db),
):
    customer = _find_customer_by_identifier(db, payload.identifier)
    if not customer:
        raise HTTPException(
            status_code=404,
            detail="No account found with this email or phone.",
        )

    if not customer.is_active:
        raise HTTPException(
            status_code=403,
            detail="Your account has been disabled.",
        )

    identifier, delivery_channel, dev_otp = await _issue_and_dispatch_otp(
        db=db,
        customer=customer,
        purpose="login",
        enforce_cooldown=True,
    )

    return {
        "message": (
            f"Login OTP sent to {identifier}."
            if delivery_channel == "email"
            else f"Login OTP generated for {identifier}."
        ),
        "identifier": identifier,
        "purpose": "login",
        "expires_in_minutes": settings.OTP_EXPIRE_MINUTES,
        "delivery_channel": delivery_channel,
        "dev_otp": dev_otp,
    }


# ============================================================
# FORGOT PASSWORD — REQUEST RESET OTP
# ============================================================

@router.post(
    "/forgot-password",
    response_model=CustomerOTPDispatchResponse,
)
async def forgot_password(
    payload: CustomerForgotPassword,
    db: Session = Depends(get_db),
):
    customer = _find_customer_by_identifier(db, payload.identifier)
    if not customer:
        raise HTTPException(
            status_code=404,
            detail="No registered account found for that email or phone.",
        )

    if not customer.is_active:
        raise HTTPException(
            status_code=403,
            detail="Your account has been disabled.",
        )

    identifier, delivery_channel, dev_otp = await _issue_and_dispatch_otp(
        db=db,
        customer=customer,
        purpose="reset_password",
        enforce_cooldown=True,
    )

    return {
        "message": (
            f"Password reset OTP sent to {identifier}."
            if delivery_channel == "email"
            else f"Password reset OTP generated for {identifier}."
        ),
        "identifier": identifier,
        "purpose": "reset_password",
        "expires_in_minutes": settings.OTP_EXPIRE_MINUTES,
        "delivery_channel": delivery_channel,
        "dev_otp": dev_otp,
    }


# ============================================================
# RESET PASSWORD WITH OTP
# ============================================================

@router.post("/reset-password")
def reset_password(
    payload: CustomerResetPassword,
    db: Session = Depends(get_db),
):
    customer = _find_customer_by_identifier(db, payload.identifier)
    if not customer:
        raise HTTPException(
            status_code=404,
            detail="Account not found.",
        )

    _validate_password(payload.new_password)
    _verify_otp_record(db, customer, payload.otp, "reset_password")

    customer.password_hash = hash_password(payload.new_password)
    customer.is_verified = True
    db.commit()

    return {
        "message": "Your password has been reset successfully. You can now sign in.",
    }


# ============================================================
# PROFILE — GET CURRENT CUSTOMER
# ============================================================

@router.get(
    "/me",
    response_model=CustomerResponse,
)
def get_customer_profile(
    current_customer: Customer = Depends(get_current_customer),
):
    return current_customer


# ============================================================
# PROFILE — UPDATE CUSTOMER DETAILS
# ============================================================

@router.patch(
    "/profile",
    response_model=CustomerResponse,
)
def update_customer_profile(
    payload: CustomerProfileUpdate,
    db: Session = Depends(get_db),
    current_customer: Customer = Depends(get_current_customer),
):
    if payload.full_name is not None:
        clean_name = payload.full_name.strip()
        if len(clean_name) < 2:
            raise HTTPException(
                status_code=400,
                detail="Full name must be at least 2 characters.",
            )
        current_customer.full_name = clean_name

    if payload.phone is not None:
        clean_phone = _normalize_phone(payload.phone)
        if clean_phone and len(re.sub(r"\D", "", clean_phone)) < 8:
            raise HTTPException(
                status_code=400,
                detail="Please enter a valid phone number.",
            )
        if clean_phone:
            conflict = db.scalar(
                select(Customer).where(
                    Customer.phone == clean_phone,
                    Customer.id != current_customer.id,
                )
            )
            if conflict:
                raise HTTPException(
                    status_code=409,
                    detail="This phone number is already in use by another account.",
                )
        current_customer.phone = clean_phone

    if payload.city is not None:
        current_customer.city = payload.city.strip() or None

    if payload.preferred_interest is not None:
        current_customer.preferred_interest = (
            payload.preferred_interest.strip() or None
        )

    if payload.budget_range is not None:
        current_customer.budget_range = payload.budget_range.strip() or None

    db.commit()
    db.refresh(current_customer)
    return current_customer


# ============================================================
# PROFILE — CHANGE PASSWORD
# ============================================================

@router.post("/change-password")
def change_customer_password(
    payload: CustomerChangePassword,
    db: Session = Depends(get_db),
    current_customer: Customer = Depends(get_current_customer),
):
    if not verify_password(
        payload.current_password,
        current_customer.password_hash,
    ):
        raise HTTPException(
            status_code=400,
            detail="Current password is incorrect.",
        )

    _validate_password(payload.new_password)
    current_customer.password_hash = hash_password(payload.new_password)
    db.commit()

    return {"message": "Password updated successfully."}


# ============================================================
# ADMIN — CUSTOMER MATCHING HELPERS
# ============================================================

def _build_activity_filter(model, customer: Customer):
    conditions = [func.lower(model.email) == customer.email.lower()]
    if customer.phone:
        conditions.append(model.phone == customer.phone)
        digits = re.sub(r"\D", "", customer.phone)
        if len(digits) >= 10:
            conditions.append(model.phone.like(f"%{digits[-10:]}"))
    return or_(*conditions)


# ============================================================
# ADMIN — LIST ALL CUSTOMERS WITH SUMMARY COUNTS
# ============================================================

@router.get(
    "/admin/customers",
    response_model=list[CustomerAdminListItemResponse],
)
def admin_list_customers(
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
):
    customers = db.scalars(
        select(Customer).order_by(desc(Customer.created_at))
    ).all()

    results: list[dict] = []
    for cust in customers:
        inquiry_count = db.scalar(
            select(func.count(Inquiry.id)).where(
                _build_activity_filter(Inquiry, cust)
            )
        ) or 0
        sell_property_count = db.scalar(
            select(func.count(SellProperty.id)).where(
                _build_activity_filter(SellProperty, cust)
            )
        ) or 0
        channel_partner_count = db.scalar(
            select(func.count(ChannelPartner.id)).where(
                _build_activity_filter(ChannelPartner, cust)
            )
        ) or 0
        otp_count = db.scalar(
            select(func.count(CustomerOTP.id)).where(
                or_(
                    CustomerOTP.customer_id == cust.id,
                    func.lower(CustomerOTP.identifier) == cust.email.lower(),
                )
            )
        ) or 0

        item = CustomerResponse.model_validate(cust).model_dump()
        item["inquiry_count"] = int(inquiry_count)
        item["sell_property_count"] = int(sell_property_count)
        item["channel_partner_count"] = int(channel_partner_count)
        item["otp_count"] = int(otp_count)
        results.append(item)

    return results


# ============================================================
# ADMIN — GET FULL CUSTOMER 360 DETAILS
# ============================================================

@router.get(
    "/admin/customers/{customer_id}",
    response_model=CustomerAdminDetailResponse,
)
def admin_get_customer_detail(
    customer_id: int,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
):
    customer = db.get(Customer, customer_id)
    if not customer:
        raise HTTPException(
            status_code=404,
            detail="Customer not found.",
        )

    inquiries = db.scalars(
        select(Inquiry)
        .where(_build_activity_filter(Inquiry, customer))
        .order_by(desc(Inquiry.created_at))
    ).all()

    sell_properties = db.scalars(
        select(SellProperty)
        .where(_build_activity_filter(SellProperty, customer))
        .order_by(desc(SellProperty.created_at))
    ).all()

    channel_partners = db.scalars(
        select(ChannelPartner)
        .where(_build_activity_filter(ChannelPartner, customer))
        .order_by(desc(ChannelPartner.created_at))
    ).all()

    otp_logs = db.scalars(
        select(CustomerOTP)
        .where(
            or_(
                CustomerOTP.customer_id == customer.id,
                func.lower(CustomerOTP.identifier) == customer.email.lower(),
            )
        )
        .order_by(desc(CustomerOTP.created_at))
        .limit(25)
    ).all()

    payload = CustomerResponse.model_validate(customer).model_dump()
    payload["inquiries"] = inquiries
    payload["sell_properties"] = sell_properties
    payload["channel_partners"] = channel_partners
    payload["otp_logs"] = otp_logs
    return payload


# ============================================================
# ADMIN — UPDATE CUSTOMER STATUS / PROFILE
# ============================================================

@router.patch(
    "/admin/customers/{customer_id}",
    response_model=CustomerResponse,
)
def admin_update_customer(
    customer_id: int,
    payload: CustomerAdminUpdate,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
):
    customer = db.get(Customer, customer_id)
    if not customer:
        raise HTTPException(
            status_code=404,
            detail="Customer not found.",
        )

    if payload.full_name is not None:
        clean_name = payload.full_name.strip()
        if len(clean_name) < 2:
            raise HTTPException(
                status_code=400,
                detail="Full name must be at least 2 characters.",
            )
        customer.full_name = clean_name

    if payload.phone is not None:
        clean_phone = _normalize_phone(payload.phone)
        if clean_phone:
            conflict = db.scalar(
                select(Customer).where(
                    Customer.phone == clean_phone,
                    Customer.id != customer.id,
                )
            )
            if conflict:
                raise HTTPException(
                    status_code=409,
                    detail="Phone number is already used by another customer.",
                )
        customer.phone = clean_phone

    if payload.city is not None:
        customer.city = payload.city.strip() or None

    if payload.preferred_interest is not None:
        customer.preferred_interest = (
            payload.preferred_interest.strip() or None
        )

    if payload.budget_range is not None:
        customer.budget_range = payload.budget_range.strip() or None

    if payload.is_verified is not None:
        customer.is_verified = payload.is_verified

    if payload.is_active is not None:
        customer.is_active = payload.is_active

    db.commit()
    db.refresh(customer)
    return customer


# ============================================================
# ADMIN — DELETE CUSTOMER
# ============================================================

@router.delete(
    "/admin/customers/{customer_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def admin_delete_customer(
    customer_id: int,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
):
    customer = db.get(Customer, customer_id)
    if not customer:
        raise HTTPException(
            status_code=404,
            detail="Customer not found.",
        )

    db.delete(customer)
    db.commit()
    return None
