"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Smartphone,
} from "lucide-react";

import OtpCodeInput from "@/components/customer/OtpCodeInput";
import {
  getCustomerToken,
  loginCustomerWithPassword,
  requestCustomerLoginOtp,
  resendCustomerOtp,
  saveCustomerSession,
  verifyCustomerOtp,
} from "@/lib/customer-auth";

type AuthMode = "password" | "otp-request" | "otp-verify";

export default function LoginClient() {
  const router = useRouter();

  const [mode, setMode] = useState<AuthMode>("password");
  const [otpPurpose, setOtpPurpose] = useState<"login" | "register">("login");

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [otpCode, setOtpCode] = useState("");
  const [devOtpPreview, setDevOtpPreview] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);

  const [needsVerification, setNeedsVerification] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState("");
  const [infoMessage, setInfoMessage] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (getCustomerToken()) {
        router.replace("/profile");
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [router]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendCooldown]);

  async function handlePasswordLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setInfoMessage("");
    setNeedsVerification(false);

    if (!identifier.trim() || !password) {
      setError("Please enter your email/phone and password.");
      return;
    }

    try {
      setSubmitting(true);
      const auth = await loginCustomerWithPassword({
        identifier: identifier.trim(),
        password,
      });
      saveCustomerSession(auth.access_token, auth.customer);
      router.push("/profile");
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Unable to sign in right now.";
      setError(msg);
      if (msg.toLowerCase().includes("verify your email with otp")) {
        setNeedsVerification(true);
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleVerifyAccountWithOtp() {
    setError("");
    try {
      setSubmitting(true);
      const res = await resendCustomerOtp({
        identifier: identifier.trim(),
        purpose: "register",
      });
      setOtpPurpose("register");
      setOtpCode("");
      setDevOtpPreview(res.dev_otp ?? null);
      setInfoMessage(res.message);
      setResendCooldown(30);
      setNeedsVerification(false);
      setMode("otp-verify");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send OTP.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRequestLoginOtp(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setInfoMessage("");

    if (!identifier.trim()) {
      setError("Please enter your registered email or phone number.");
      return;
    }

    try {
      setSubmitting(true);
      const res = await requestCustomerLoginOtp(identifier.trim());
      setOtpPurpose("login");
      setOtpCode("");
      setDevOtpPreview(res.dev_otp ?? null);
      setInfoMessage(res.message);
      setResendCooldown(30);
      setMode("otp-verify");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not generate login OTP."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleVerifyOtpLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (otpCode.trim().length !== 6) {
      setError("Please enter the 6-digit OTP code.");
      return;
    }

    try {
      setSubmitting(true);
      const auth = await verifyCustomerOtp({
        identifier: identifier.trim(),
        otp: otpCode.trim(),
        purpose: otpPurpose,
      });
      saveCustomerSession(auth.access_token, auth.customer);
      router.push("/profile");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid OTP code.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResendOtp() {
    if (resendCooldown > 0 || resending) return;
    setError("");
    try {
      setResending(true);
      const res = await resendCustomerOtp({
        identifier: identifier.trim(),
        purpose: otpPurpose,
      });
      setDevOtpPreview(res.dev_otp ?? null);
      setInfoMessage(res.message);
      setResendCooldown(30);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to resend OTP.");
    } finally {
      setResending(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f6f5f0] px-4 pb-20 pt-28 sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl border border-[#043927]/15 bg-white shadow-[0_24px_60px_rgba(4,57,39,0.1)] lg:grid-cols-[0.92fr_1.08fr]">
        {/* Left Emerald Brand Panel */}
        <div className="relative flex flex-col justify-between bg-[#043927] p-8 text-white sm:p-10">
          <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[#C9A45C]/15 blur-3xl" />

          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#C9A45C]/40 bg-white/5 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[#C9A45C]">
              Welcome Back
            </span>
            <h1 className="mt-5 text-3xl font-bold leading-tight sm:text-4xl">
              Customer <span className="text-[#C9A45C]">Sign In</span>
            </h1>
            <p className="mt-4 text-sm leading-7 text-white/75">
              Access your HR Realty International customer profile using your
              password or a quick one-time verification code (OTP).
            </p>
          </div>

          <div className="mt-10 space-y-3 border-t border-white/15 pt-6 text-xs text-white/80">
            <p className="font-semibold uppercase tracking-wider text-[#C9A45C]">
              New to HR Realty?
            </p>
            <p className="leading-6 text-white/70">
              Register in seconds with OTP verification to track your Dholera
              SIR interests and profile details.
            </p>
            <Link
              href="/register"
              className="mt-2 inline-flex items-center gap-2 rounded-full border border-[#C9A45C] px-5 py-2 text-xs font-bold uppercase tracking-wider text-[#C9A45C] transition hover:bg-[#C9A45C] hover:text-[#043927]"
            >
              Create Account
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Right Auth Card */}
        <div className="p-7 sm:p-10">
          {/* Login Mode Switcher */}
          <div className="mb-7 flex rounded-xl border border-gray-200 bg-gray-100 p-1">
            <button
              type="button"
              onClick={() => {
                setMode("password");
                setError("");
                setInfoMessage("");
              }}
              className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-semibold transition sm:text-sm ${
                mode === "password"
                  ? "bg-white text-[#043927] shadow-sm"
                  : "text-gray-600 hover:text-[#043927]"
              }`}
            >
              <KeyRound className="h-4 w-4" />
              Password Login
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("otp-request");
                setError("");
                setInfoMessage("");
                setNeedsVerification(false);
              }}
              className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-semibold transition sm:text-sm ${
                mode !== "password"
                  ? "bg-white text-[#043927] shadow-sm"
                  : "text-gray-600 hover:text-[#043927]"
              }`}
            >
              <Smartphone className="h-4 w-4" />
              Login with OTP
            </button>
          </div>

          {error && (
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              <p>{error}</p>
              {needsVerification && (
                <button
                  type="button"
                  onClick={handleVerifyAccountWithOtp}
                  disabled={submitting}
                  className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-[#043927] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#065239]"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-[#C9A45C]" />
                  Send Verification OTP Now
                </button>
              )}
            </div>
          )}

          {mode === "password" && (
            <form onSubmit={handlePasswordLogin} className="space-y-4">
              <div>
                <label
                  htmlFor="login-identifier"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-600"
                >
                  Email or Phone Number
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
                  <input
                    id="login-identifier"
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="you@example.com or +91 98765 43210"
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-10 pr-4 text-sm text-gray-900 outline-none transition focus:border-[#043927] focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="login-password"
                    className="block text-xs font-semibold uppercase tracking-wider text-gray-600"
                  >
                    Password
                  </label>
                  <Link
                    href="/forgot-password"
                    className="text-xs font-semibold text-[#043927] hover:text-[#b2965d]"
                  >
                    Forgot Password?
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-10 pr-10 text-sm text-gray-900 outline-none transition focus:border-[#043927] focus:bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-3 top-3 text-gray-400 hover:text-gray-700"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#043927] px-6 py-3.5 text-sm font-semibold text-white shadow-md transition hover:bg-[#065239] disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Signing In...
                  </>
                ) : (
                  <>
                    Sign In
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {mode === "otp-request" && (
            <form onSubmit={handleRequestLoginOtp} className="space-y-4">
              <div>
                <h2 className="text-xl font-bold text-[#043927]">
                  Sign In with One-Time Code
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Enter your registered email or phone number to receive a
                  6-digit login OTP.
                </p>
              </div>

              <div>
                <label
                  htmlFor="otp-login-identifier"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-600"
                >
                  Registered Email or Phone
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
                  <input
                    id="otp-login-identifier"
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="you@example.com or +91 98765 43210"
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-10 pr-4 text-sm text-gray-900 outline-none transition focus:border-[#043927] focus:bg-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#043927] px-6 py-3.5 text-sm font-semibold text-white shadow-md transition hover:bg-[#065239] disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Sending Login OTP...
                  </>
                ) : (
                  <>
                    Send 6-Digit OTP
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {mode === "otp-verify" && (
            <form onSubmit={handleVerifyOtpLogin} className="space-y-5">
              <div>
                <h2 className="text-xl font-bold text-[#043927]">
                  Enter Verification OTP
                </h2>
                <p className="mt-1 text-sm text-gray-600">
                  {infoMessage ||
                    `Enter the 6-digit code sent to ${identifier}.`}
                </p>
              </div>

              {devOtpPreview && (
                <div className="rounded-xl border border-[#C9A45C]/60 bg-amber-50 px-4 py-3 text-xs text-amber-900">
                  <span className="font-semibold">Instant OTP Preview:</span>{" "}
                  Your 6-digit code is{" "}
                  <strong className="tracking-widest text-[#043927]">
                    {devOtpPreview}
                  </strong>
                </div>
              )}

              <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-600">
                  6-Digit OTP Code
                </label>
                <OtpCodeInput
                  value={otpCode}
                  onChange={setOtpCode}
                  disabled={submitting}
                />
              </div>

              <button
                type="submit"
                disabled={submitting || otpCode.length !== 6}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#043927] px-6 py-3.5 text-sm font-semibold text-white shadow-md transition hover:bg-[#065239] disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  <>
                    Verify &amp; Sign In
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500">
                <button
                  type="button"
                  onClick={() => {
                    setMode("otp-request");
                    setError("");
                  }}
                  className="font-medium text-gray-600 hover:text-[#043927]"
                >
                  ← Change account
                </button>
                <button
                  type="button"
                  disabled={resendCooldown > 0 || resending}
                  onClick={handleResendOtp}
                  className="font-semibold text-[#043927] hover:text-[#b2965d] disabled:opacity-50"
                >
                  {resending
                    ? "Sending..."
                    : resendCooldown > 0
                      ? `Resend OTP in ${resendCooldown}s`
                      : "Resend OTP"}
                </button>
              </div>
            </form>
          )}

          <p className="mt-7 text-center text-xs text-gray-500 lg:hidden">
            Don&apos;t have an account?{" "}
            <Link
              href="/register"
              className="font-semibold text-[#043927] underline decoration-[#C9A45C]"
            >
              Register here
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
