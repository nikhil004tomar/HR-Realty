import API_URL from "./api";

export const CUSTOMER_TOKEN_KEY = "hr_realty_customer_token";
export const CUSTOMER_USER_KEY = "hr_realty_customer_user";
export const CUSTOMER_AUTH_EVENT = "hr-customer-auth-change";

export interface CustomerProfile {
  id: number;
  full_name: string;
  email: string;
  phone: string | null;
  city: string | null;
  preferred_interest: string | null;
  budget_range: string | null;
  is_verified: boolean;
  is_active: boolean;
  last_login_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface CustomerAuthTokenResponse {
  access_token: string;
  token_type: string;
  customer: CustomerProfile;
}

export interface CustomerOtpDispatchResponse {
  message: string;
  identifier: string;
  purpose: string;
  expires_in_minutes: number;
  delivery_channel: string;
  dev_otp?: string | null;
}

export function saveCustomerSession(
  token: string,
  customer: CustomerProfile
): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CUSTOMER_TOKEN_KEY, token);
    window.localStorage.setItem(CUSTOMER_USER_KEY, JSON.stringify(customer));
    window.dispatchEvent(new Event(CUSTOMER_AUTH_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

export function saveStoredCustomer(customer: CustomerProfile): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CUSTOMER_USER_KEY, JSON.stringify(customer));
    window.dispatchEvent(new Event(CUSTOMER_AUTH_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

export function getCustomerToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(CUSTOMER_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function getStoredCustomer(): CustomerProfile | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(CUSTOMER_USER_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as CustomerProfile;
  } catch {
    return null;
  }
}

export function removeCustomerSession(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(CUSTOMER_TOKEN_KEY);
    window.localStorage.removeItem(CUSTOMER_USER_KEY);
    window.dispatchEvent(new Event(CUSTOMER_AUTH_EVENT));
  } catch {
    // Ignore storage errors
  }
}

async function parseApiResponse<T>(response: Response): Promise<T> {
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const rawDetail =
      (data && typeof data.detail === "string" && data.detail) ||
      (data && typeof data.message === "string" && data.message) ||
      "";
    if (
      response.status === 404 &&
      (!rawDetail || rawDetail === "Not Found")
    ) {
      throw new Error(
        `Customer Auth service (/api/customer-auth/*) is not deployed yet on ${API_URL}. Please deploy/restart the backend server.`
      );
    }
    throw new Error(rawDetail || `Request failed (${response.status})`);
  }
  return data as T;
}

export async function registerCustomer(payload: {
  full_name: string;
  email: string;
  phone?: string;
  city?: string;
  password: string;
}): Promise<CustomerOtpDispatchResponse> {
  const response = await fetch(`${API_URL}/api/customer-auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(payload),
  });
  return parseApiResponse<CustomerOtpDispatchResponse>(response);
}

export async function verifyCustomerOtp(payload: {
  identifier: string;
  otp: string;
  purpose: "register" | "login" | "verify_email";
}): Promise<CustomerAuthTokenResponse> {
  const response = await fetch(`${API_URL}/api/customer-auth/verify-otp`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(payload),
  });
  return parseApiResponse<CustomerAuthTokenResponse>(response);
}

export async function resendCustomerOtp(payload: {
  identifier: string;
  purpose: "register" | "login" | "reset_password" | "verify_email";
}): Promise<CustomerOtpDispatchResponse> {
  const response = await fetch(`${API_URL}/api/customer-auth/resend-otp`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(payload),
  });
  return parseApiResponse<CustomerOtpDispatchResponse>(response);
}

export async function loginCustomerWithPassword(payload: {
  identifier: string;
  password: string;
}): Promise<CustomerAuthTokenResponse> {
  const response = await fetch(`${API_URL}/api/customer-auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(payload),
  });
  return parseApiResponse<CustomerAuthTokenResponse>(response);
}

export async function requestCustomerLoginOtp(
  identifier: string
): Promise<CustomerOtpDispatchResponse> {
  const response = await fetch(
    `${API_URL}/api/customer-auth/login-otp/request`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ identifier, purpose: "login" }),
    }
  );
  return parseApiResponse<CustomerOtpDispatchResponse>(response);
}

export async function requestForgotPasswordOtp(
  identifier: string
): Promise<CustomerOtpDispatchResponse> {
  const response = await fetch(`${API_URL}/api/customer-auth/forgot-password`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({ identifier }),
  });
  return parseApiResponse<CustomerOtpDispatchResponse>(response);
}

export async function resetCustomerPassword(payload: {
  identifier: string;
  otp: string;
  new_password: string;
}): Promise<{ message: string }> {
  const response = await fetch(`${API_URL}/api/customer-auth/reset-password`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(payload),
  });
  return parseApiResponse<{ message: string }>(response);
}

export async function fetchCustomerProfile(): Promise<CustomerProfile> {
  const token = getCustomerToken();
  if (!token) {
    throw new Error("Please sign in to view your profile.");
  }

  const response = await fetch(`${API_URL}/api/customer-auth/me`, {
    method: "GET",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });
  if (response.status === 401) {
    removeCustomerSession();
  }
  return parseApiResponse<CustomerProfile>(response);
}

export async function updateCustomerProfile(payload: {
  full_name?: string;
  phone?: string;
  city?: string;
  preferred_interest?: string;
  budget_range?: string;
}): Promise<CustomerProfile> {
  const token = getCustomerToken();
  if (!token) {
    throw new Error("Session expired. Please sign in again.");
  }

  const response = await fetch(`${API_URL}/api/customer-auth/profile`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  if (response.status === 401) {
    removeCustomerSession();
  }
  return parseApiResponse<CustomerProfile>(response);
}

export async function changeCustomerPassword(payload: {
  current_password: string;
  new_password: string;
}): Promise<{ message: string }> {
  const token = getCustomerToken();
  if (!token) {
    throw new Error("Session expired. Please sign in again.");
  }

  const response = await fetch(`${API_URL}/api/customer-auth/change-password`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  if (response.status === 401) {
    removeCustomerSession();
  }
  return parseApiResponse<{ message: string }>(response);
}
