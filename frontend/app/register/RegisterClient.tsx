"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  User,
} from "lucide-react";

import OtpCodeInput from "@/components/customer/OtpCodeInput";
import {
  getCustomerToken,
  registerCustomer,
  resendCustomerOtp,
  saveCustomerSession,
  verifyCustomerOtp,
} from "@/lib/customer-auth";

export default function RegisterClient() {
  const router = useRouter();

  const [step, setStep] = useState<"form" | "otp">("form");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [otpIdentifier, setOtpIdentifier] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [devOtpPreview, setDevOtpPreview] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);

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

  async function handleRegisterSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setInfoMessage("");

    if (fullName.trim().length < 2) {
      setError("Please enter your full name (at least 2 characters).");
      return;
    }
    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setSubmitting(true);
      const res = await registerCustomer({
        full_name: fullName.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        city: city.trim() || undefined,
        password,
      });

      setOtpIdentifier(res.identifier);
      setOtpCode("");
      setDevOtpPreview(res.dev_otp ?? null);
      setInfoMessage(res.message);
      setResendCooldown(30);
      setStep("otp");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to register account."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleVerifyOtpSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (otpCode.trim().length !== 6) {
      setError("Please enter the 6-digit OTP code.");
      return;
    }

    try {
      setSubmitting(true);
      const auth = await verifyCustomerOtp({
        identifier: otpIdentifier,
        otp: otpCode.trim(),
        purpose: "register",
      });
      saveCustomerSession(auth.access_token, auth.customer);
      router.push("/profile");
    } catch (err) {
      setError(err instanceof Error ? err.message : "OTP verification failed.");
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
        identifier: otpIdentifier,
        purpose: "register",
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
              Customer Portal
            </span>
            <h1 className="mt-5 text-3xl font-bold leading-tight sm:text-4xl">
              Join HR Realty{" "}
              <span className="text-[#C9A45C]">International</span>
            </h1>
            <p className="mt-4 text-sm leading-7 text-white/75">
              Create your verified customer account to manage investment
              preferences, save Dholera SIR project details, and connect with
              our advisory team directly.
            </p>
          </div>

          <div className="mt-10 space-y-4 border-t border-white/15 pt-6 text-sm text-white/85">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#C9A45C]" />
              <span>OTP-verified account security &amp; password recovery</span>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#C9A45C]" />
              <span>Tailored Dholera SIR plot &amp; budget profile</span>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="p-7 sm:p-10">
          {step === "form" ? (
            <>
              <div className="mb-7">
                <h2 className="text-2xl font-bold text-[#043927]">
                  Create Customer Account
                </h2>
                <p className="mt-1.5 text-sm text-gray-500">
                  Already have an account?{" "}
                  <Link
                    href="/login"
                    className="font-semibold text-[#043927] underline decoration-[#C9A45C] underline-offset-4 hover:text-[#b2965d]"
                  >
                    Sign in
                  </Link>
                </p>
              </div>

              {error && (
                <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              <form onSubmit={handleRegisterSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="reg-name"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-600"
                  >
                    Full Name *
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
                    <input
                      id="reg-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Enter your full name"
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-10 pr-4 text-sm text-gray-900 outline-none transition focus:border-[#043927] focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="reg-email"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-600"
                  >
                    Email Address *
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
                    <input
                      id="reg-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-10 pr-4 text-sm text-gray-900 outline-none transition focus:border-[#043927] focus:bg-white"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="reg-phone"
                      className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-600"
                    >
                      Phone Number
                    </label>
                    <div className="relative">
                      <Phone className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
                      <input
                        id="reg-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-10 pr-4 text-sm text-gray-900 outline-none transition focus:border-[#043927] focus:bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="reg-city"
                      className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-600"
                    >
                      City
                    </label>
                    <div className="relative">
                      <MapPin className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
                      <input
                        id="reg-city"
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Ahmedabad / Delhi"
                        className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-10 pr-4 text-sm text-gray-900 outline-none transition focus:border-[#043927] focus:bg-white"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="reg-password"
                      className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-600"
                    >
                      Password *
                    </label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
                      <input
                        id="reg-password"
                        type={showPassword ? "text" : "password"}
                        required
                        minLength={6}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Min. 6 characters"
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

                  <div>
                    <label
                      htmlFor="reg-confirm-password"
                      className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-600"
                    >
                      Confirm Password *
                    </label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
                      <input
                        id="reg-confirm-password"
                        type={showPassword ? "text" : "password"}
                        required
                        minLength={6}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Repeat password"
                        className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-10 pr-4 text-sm text-gray-900 outline-none transition focus:border-[#043927] focus:bg-white"
                      />
                    </div>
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
                      Sending Verification OTP...
                    </>
                  ) : (
                    <>
                      Create Account &amp; Send OTP
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </form>
            </>
          ) : (
            <>
              <div className="mb-6">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-[#043927]">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#C9A45C]" />
                  OTP Verification
                </span>
                <h2 className="mt-3 text-2xl font-bold text-[#043927]">
                  Verify Your Email
                </h2>
                <p className="mt-1.5 text-sm text-gray-600">
                  {infoMessage ||
                    `Enter the 6-digit verification code sent to ${otpIdentifier}.`}
                </p>
              </div>

              {devOtpPreview && (
                <div className="mb-5 rounded-xl border border-[#C9A45C]/60 bg-amber-50 px-4 py-3 text-xs text-amber-900">
                  <span className="font-semibold">Instant OTP Preview:</span>{" "}
                  Your 6-digit verification code is{" "}
                  <strong className="tracking-widest text-[#043927]">
                    {devOtpPreview}
                  </strong>
                </div>
              )}

              {error && (
                <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              <form onSubmit={handleVerifyOtpSubmit} className="space-y-6">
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
                      Verifying OTP...
                    </>
                  ) : (
                    <>
                      Verify &amp; Continue to Profile
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500">
                  <button
                    type="button"
                    onClick={() => {
                      setStep("form");
                      setError("");
                    }}
                    className="font-medium text-gray-600 hover:text-[#043927]"
                  >
                    ← Edit details
                  </button>

                  <button
                    type="button"
                    disabled={resendCooldown > 0 || resending}
                    onClick={handleResendOtp}
                    className="font-semibold text-[#043927] hover:text-[#b2965d] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {resending
                      ? "Sending..."
                      : resendCooldown > 0
                        ? `Resend OTP in ${resendCooldown}s`
                        : "Resend OTP"}
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
