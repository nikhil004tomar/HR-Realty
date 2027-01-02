"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
} from "lucide-react";

import OtpCodeInput from "@/components/customer/OtpCodeInput";
import {
  requestForgotPasswordOtp,
  resendCustomerOtp,
  resetCustomerPassword,
} from "@/lib/customer-auth";

export default function ForgotPasswordClient() {
  const [step, setStep] = useState<"request" | "reset" | "done">("request");

  const [identifier, setIdentifier] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [devOtpPreview, setDevOtpPreview] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);

  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState("");
  const [infoMessage, setInfoMessage] = useState("");

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendCooldown]);

  async function handleRequestReset(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setInfoMessage("");

    if (!identifier.trim()) {
      setError("Please enter your registered email or phone number.");
      return;
    }

    try {
      setSubmitting(true);
      const res = await requestForgotPasswordOtp(identifier.trim());
      setDevOtpPreview(res.dev_otp ?? null);
      setInfoMessage(res.message);
      setResendCooldown(30);
      setOtpCode("");
      setStep("reset");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to send reset OTP."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResetSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (otpCode.trim().length !== 6) {
      setError("Please enter the 6-digit OTP code.");
      return;
    }
    if (newPassword.length < 6) {
      setError("New password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setSubmitting(true);
      const res = await resetCustomerPassword({
        identifier: identifier.trim(),
        otp: otpCode.trim(),
        new_password: newPassword,
      });
      setInfoMessage(res.message);
      setStep("done");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to reset password."
      );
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
        purpose: "reset_password",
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
      <div className="mx-auto max-w-lg overflow-hidden rounded-3xl border border-[#043927]/15 bg-white shadow-[0_24px_60px_rgba(4,57,39,0.1)]">
        {/* Emerald Top Banner */}
        <div className="bg-[#043927] px-7 py-7 text-white sm:px-9">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C9A45C] hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Sign In
          </Link>
          <div className="mt-4 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-[#C9A45C]">
              <KeyRound className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Reset Password</h1>
              <p className="text-xs text-white/70">
                Recover your customer account securely using OTP
              </p>
            </div>
          </div>
        </div>

        <div className="p-7 sm:p-9">
          {error && (
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {step === "request" && (
            <form onSubmit={handleRequestReset} className="space-y-5">
              <p className="text-sm leading-6 text-gray-600">
                Enter the email address or phone number associated with your
                account and we will send you a 6-digit reset OTP.
              </p>

              <div>
                <label
                  htmlFor="forgot-identifier"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-600"
                >
                  Registered Email or Phone
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
                  <input
                    id="forgot-identifier"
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
                    Sending Reset OTP...
                  </>
                ) : (
                  <>
                    Send Reset OTP
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {step === "reset" && (
            <form onSubmit={handleResetSubmit} className="space-y-5">
              <p className="text-sm text-gray-600">
                {infoMessage || `Enter the 6-digit OTP sent to ${identifier}.`}
              </p>

              {devOtpPreview && (
                <div className="rounded-xl border border-[#C9A45C]/60 bg-amber-50 px-4 py-3 text-xs text-amber-900">
                  <span className="font-semibold">Instant OTP Preview:</span>{" "}
                  Your password reset OTP is{" "}
                  <strong className="tracking-widest text-[#043927]">
                    {devOtpPreview}
                  </strong>
                </div>
              )}

              <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-600">
                  6-Digit Reset OTP
                </label>
                <OtpCodeInput
                  value={otpCode}
                  onChange={setOtpCode}
                  disabled={submitting}
                />
              </div>

              <div>
                <label
                  htmlFor="reset-new-password"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-600"
                >
                  New Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
                  <input
                    id="reset-new-password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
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
                  htmlFor="reset-confirm-password"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-600"
                >
                  Confirm New Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
                  <input
                    id="reset-confirm-password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat new password"
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-10 pr-4 text-sm text-gray-900 outline-none transition focus:border-[#043927] focus:bg-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting || otpCode.length !== 6}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#043927] px-6 py-3.5 text-sm font-semibold text-white shadow-md transition hover:bg-[#065239] disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Resetting Password...
                  </>
                ) : (
                  <>
                    Update Password
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>

              <div className="flex items-center justify-between text-xs text-gray-500">
                <button
                  type="button"
                  onClick={() => {
                    setStep("request");
                    setError("");
                  }}
                  className="font-medium hover:text-[#043927]"
                >
                  ← Use different email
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

          {step === "done" && (
            <div className="py-4 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h2 className="mt-4 text-xl font-bold text-[#043927]">
                Password Updated Successfully
              </h2>
              <p className="mt-2 text-sm text-gray-600">
                {infoMessage ||
                  "You can now sign in with your new password."}
              </p>
              <Link
                href="/login"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#043927] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#065239]"
              >
                Continue to Sign In
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
