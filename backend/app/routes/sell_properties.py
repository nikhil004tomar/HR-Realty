from fastapi import APIRouter, Depends, HTTPException

from sqlalchemy import select
from sqlalchemy.orm import Session

from ..auth import get_current_admin
from ..database import get_db
from ..models import Admin, SellProperty
from ..schemas import (
    SellPropertyCreate,
    SellPropertyResponse,
    SellPropertyUpdate,
)


router = APIRouter(
    prefix="/api/sell-properties",
    tags=["Sell Properties"],
)

ALLOWED_STATUSES = {
    "new",
    "contacted",
    "qualified",
    "closed",
}


# ============================================================
# CREATE SELL PROPERTY LISTING
# PUBLIC
# ============================================================

@router.post(
    "",
    response_model=SellPropertyResponse,
    status_code=201,
)
def create_sell_property(
    listing_data: SellPropertyCreate,
    db: Session = Depends(get_db),
):
    """
    Public endpoint.

    Allows property owners to submit land/property details
    from the Sell Your Property page.
    """

    name = listing_data.name.strip()
    phone = listing_data.phone.strip()
    email = listing_data.email.strip() if listing_data.email else None
    land_type = listing_data.land_type.strip()
    location = listing_data.location.strip()
    na_status = listing_data.na_status.strip()
    tp = listing_data.tp.strip()
    message = listing_data.message.strip() if listing_data.message else None

    if not name:
        raise HTTPException(
            status_code=400,
            detail="Full name is required.",
        )

    if not phone:
        raise HTTPException(
            status_code=400,
            detail="Phone number is required.",
        )

    if not land_type:
        raise HTTPException(
            status_code=400,
            detail="Land type is required.",
        )

    if not location:
        raise HTTPException(
            status_code=400,
            detail="Location is required.",
        )

    if listing_data.land_size <= 0:
        raise HTTPException(
            status_code=400,
            detail="Land size must be greater than zero.",
        )

    if listing_data.price_per_sq_yard <= 0:
        raise HTTPException(
            status_code=400,
            detail="Price per sq. yard must be greater than zero.",
        )

    if not na_status:
        raise HTTPException(
            status_code=400,
            detail="NA status is required.",
        )

    if not tp:
        raise HTTPException(
            status_code=400,
            detail="TP is required.",
        )

    # Server-side authoritative total price calculation
    expected_total_price = round(
        listing_data.land_size * listing_data.price_per_sq_yard,
        2,
    )

    listing = SellProperty(
        name=name,
        phone=phone,
        email=email or None,
        land_type=land_type,
        location=location,
        land_size=listing_data.land_size,
        price_per_sq_yard=listing_data.price_per_sq_yard,
        expected_total_price=expected_total_price,
        na_status=na_status,
        tp=tp,
        message=message or None,
    )

    db.add(listing)
    db.commit()
    db.refresh(listing)

    return listing


# ============================================================
# GET ALL SELL PROPERTY LISTINGS
# ADMIN ONLY
# ============================================================

@router.get(
    "",
    response_model=list[SellPropertyResponse],
)
def get_sell_properties(
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
):
    """
    Admin-only endpoint.

    Returns all submitted property/land listings.
    """

    listings = db.scalars(
        select(SellProperty).order_by(
            SellProperty.created_at.desc()
        )
    ).all()

    return listings


# ============================================================
# GET SINGLE SELL PROPERTY LISTING
# ADMIN ONLY
# ============================================================

@router.get(
    "/{listing_id}",
    response_model=SellPropertyResponse,
)
def get_sell_property(
    listing_id: int,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
):
    """
    Admin-only endpoint.

    Returns one submitted property listing.
    """

    listing = db.get(SellProperty, listing_id)

    if not listing:
        raise HTTPException(
            status_code=404,
            detail="Property listing not found",
        )

    return listing


# ============================================================
# UPDATE SELL PROPERTY LISTING
# ADMIN ONLY
# ============================================================

@router.patch(
    "/{listing_id}",
    response_model=SellPropertyResponse,
)
def update_sell_property(
    listing_id: int,
    listing_data: SellPropertyUpdate,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
):
    """
    Admin-only endpoint.

    Updates status and/or admin notes on a property listing.
    """

    listing = db.get(SellProperty, listing_id)

    if not listing:
        raise HTTPException(
            status_code=404,
            detail="Property listing not found",
        )

    if listing_data.status is not None:
        normalized_status = listing_data.status.strip().lower()
        if normalized_status not in ALLOWED_STATUSES:
            raise HTTPException(
                status_code=400,
                detail="Invalid status value",
            )
        listing.status = normalized_status

    if listing_data.admin_notes is not None:
        listing.admin_notes = listing_data.admin_notes.strip() or None

    db.commit()
    db.refresh(listing)

    return listing


# ============================================================
# DELETE SELL PROPERTY LISTING
# ADMIN ONLY
# ============================================================

@router.delete(
    "/{listing_id}",
    status_code=204,
)
def delete_sell_property(
    listing_id: int,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
):
    """
    Admin-only endpoint.

    Permanently deletes a property listing.
    """

    listing = db.get(SellProperty, listing_id)

    if not listing:
        raise HTTPException(
            status_code=404,
            detail="Property listing not found",
        )

    db.delete(listing)
    db.commit()

    return None
