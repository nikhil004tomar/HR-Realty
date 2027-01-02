"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  Loader2,
  Lock,
  LogOut,
  Mail,
  MapPin,
  Phone,
  Save,
  ShieldCheck,
  User,
} from "lucide-react";

import {
  changeCustomerPassword,
  fetchCustomerProfile,
  getCustomerToken,
  removeCustomerSession,
  saveStoredCustomer,
  updateCustomerProfile,
  type CustomerProfile,
} from "@/lib/customer-auth";

const INTEREST_OPTIONS = [
  "Residential Plots",
  "Commercial Property",
  "Bulk Land",
  "Dholera SIR Investment",
  "Industrial / Logistics",
];

const BUDGET_OPTIONS = [
  "Under ₹25 Lac",
  "₹25 Lac – ₹50 Lac",
  "₹50 Lac – ₹1 Cr",
  "₹1 Cr – ₹5 Cr",
  "Above ₹5 Cr",
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "HR";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatDate(dateStr?: string | null): string {
  if (!dateStr) return "Just now";
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function ProfileClient() {
  const router = useRouter();

  const [profile, setProfile] = useState<CustomerProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  // Profile form state
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [preferredInterest, setPreferredInterest] = useState("");
  const [budgetRange, setBudgetRange] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMessage, setProfileMessage] = useState("");
  const [profileError, setProfileError] = useState("");

  // Password form state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const loadProfile = useCallback(async () => {
    const token = getCustomerToken();
    if (!token) {
      router.replace("/login");
      return;
    }

    try {
      setLoading(true);
      setLoadError("");
      const data = await fetchCustomerProfile();
      setProfile(data);
      saveStoredCustomer(data);

      setFullName(data.full_name || "");
      setPhone(data.phone || "");
      setCity(data.city || "");
      setPreferredInterest(data.preferred_interest || "");
      setBudgetRange(data.budget_range || "");
    } catch (err) {
      if (!getCustomerToken()) {
        router.replace("/login");
        return;
      }
      setLoadError(
        err instanceof Error ? err.message : "Failed to load customer profile."
      );
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadProfile();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadProfile]);

  function handleLogout() {
    removeCustomerSession();
    router.push("/login");
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setProfileError("");
    setProfileMessage("");

    if (fullName.trim().length < 2) {
      setProfileError("Full name must be at least 2 characters.");
      return;
    }

    try {
      setSavingProfile(true);
      const updated = await updateCustomerProfile({
        full_name: fullName.trim(),
        phone: phone.trim(),
        city: city.trim(),
        preferred_interest: preferredInterest,
        budget_range: budgetRange,
      });
      setProfile(updated);
      saveStoredCustomer(updated);
      setProfileMessage("Profile details saved successfully.");
    } catch (err) {
      setProfileError(
        err instanceof Error ? err.message : "Unable to update profile."
      );
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleUpdatePassword(e: React.FormEvent) {
    e.preventDefault();
    setPasswordError("");
    setPasswordMessage("");

    if (newPassword.length < 6) {
      setPasswordError("New password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }

    try {
      setSavingPassword(true);
      const res = await changeCustomerPassword({
        current_password: currentPassword,
        new_password: newPassword,
      });
      setPasswordMessage(res.message);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
    } catch (err) {
      setPasswordError(
        err instanceof Error ? err.message : "Unable to change password."
      );
    } finally {
      setSavingPassword(false);
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f6f5f0] pt-24">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-[#043927]" />
          <p className="mt-4 text-sm font-medium text-gray-600">
            Loading your customer profile...
          </p>
        </div>
      </main>
    );
  }

  if (loadError || !profile) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f6f5f0] px-4 pt-24">
        <div className="max-w-md rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
          <h1 className="text-xl font-bold text-[#043927]">
            Session Unavailable
          </h1>
          <p className="mt-2 text-sm text-gray-600">
            {loadError || "Please sign in to access your profile."}
          </p>
          <Link
            href="/login"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#043927] px-5 py-2.5 text-sm font-semibold text-white"
          >
            Go to Sign In
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f6f5f0] px-4 pb-20 pt-28 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Top Profile Overview Card */}
        <section className="relative overflow-hidden rounded-3xl bg-[#043927] p-7 text-white shadow-xl sm:p-9">
          <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[#C9A45C]/15 blur-3xl" />

          <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div className="flex items-center gap-5">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-[#C9A45C]/60 bg-white/10 text-xl font-bold text-[#C9A45C] sm:h-20 sm:w-20 sm:text-2xl">
                {getInitials(profile.full_name)}
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-2xl font-bold sm:text-3xl">
                    {profile.full_name}
                  </h1>
                  {profile.is_verified && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-200">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      OTP Verified
                    </span>
                  )}
                </div>

                <p className="mt-1 text-sm text-white/75">{profile.email}</p>

                <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-white/65">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-[#C9A45C]" />
                    Member since {formatDate(profile.created_at)}
                  </span>
                  {profile.city && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[#C9A45C]" />
                      {profile.city}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex w-fit items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:border-[#C9A45C] hover:bg-[#C9A45C] hover:text-[#043927]"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-[1.45fr_0.95fr]">
          {/* Left: Profile & Investment Preferences Form */}
          <section className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-6">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C9A45C]">
                Account Settings
              </p>
              <h2 className="mt-1 text-xl font-bold text-[#043927]">
                Personal &amp; Investment Profile
              </h2>
            </div>

            {profileError && (
              <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {profileError}
              </div>
            )}

            {profileMessage && (
              <div className="mb-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{profileMessage}</span>
              </div>
            )}

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="profile-name"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-600"
                  >
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
                    <input
                      id="profile-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-10 pr-4 text-sm text-gray-900 outline-none transition focus:border-[#043927] focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="profile-email"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-600"
                  >
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
                    <input
                      id="profile-email"
                      type="email"
                      disabled
                      value={profile.email}
                      className="w-full cursor-not-allowed rounded-xl border border-gray-200 bg-gray-100 py-3 pl-10 pr-4 text-sm text-gray-500"
                    />
                  </div>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="profile-phone"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-600"
                  >
                    Phone Number
                  </label>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
                    <input
                      id="profile-phone"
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
                    htmlFor="profile-city"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-600"
                  >
                    City
                  </label>
                  <div className="relative">
                    <MapPin className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
                    <input
                      id="profile-city"
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Your city"
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-10 pr-4 text-sm text-gray-900 outline-none transition focus:border-[#043927] focus:bg-white"
                    />
                  </div>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="profile-interest"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-600"
                  >
                    Property Interest
                  </label>
                  <select
                    id="profile-interest"
                    value={preferredInterest}
                    onChange={(e) => setPreferredInterest(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-[#043927] focus:bg-white"
                  >
                    <option value="">Select preference</option>
                    {INTEREST_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="profile-budget"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-600"
                  >
                    Budget Range
                  </label>
                  <select
                    id="profile-budget"
                    value={budgetRange}
                    onChange={(e) => setBudgetRange(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-[#043927] focus:bg-white"
                  >
                    <option value="">Select budget</option>
                    {BUDGET_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#043927] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#065239] disabled:opacity-60"
                >
                  {savingProfile ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Saving Profile...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" />
                      Save Changes
                    </>
                  )}
                </button>
              </div>
            </form>
          </section>

          {/* Right: Security / Change Password & Quick Links */}
          <div className="space-y-6">
            <section className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="mb-5">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C9A45C]">
                  Security
                </p>
                <h2 className="mt-1 text-xl font-bold text-[#043927]">
                  Change Password
                </h2>
              </div>

              {passwordError && (
                <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {passwordError}
                </div>
              )}

              {passwordMessage && (
                <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{passwordMessage}</span>
                </div>
              )}

              <form onSubmit={handleUpdatePassword} className="space-y-4">
                <div>
                  <label
                    htmlFor="sec-current-password"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-600"
                  >
                    Current Password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
                    <input
                      id="sec-current-password"
                      type="password"
                      required
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[#043927] focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="sec-new-password"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-600"
                  >
                    New Password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
                    <input
                      id="sec-new-password"
                      type="password"
                      required
                      minLength={6}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[#043927] focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="sec-confirm-password"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-600"
                  >
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
                    <input
                      id="sec-confirm-password"
                      type="password"
                      required
                      minLength={6}
                      value={confirmNewPassword}
                      onChange={(e) => setConfirmNewPassword(e.target.value)}
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[#043927] focus:bg-white"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={savingPassword}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#043927] px-5 py-2.5 text-sm font-semibold text-[#043927] transition hover:bg-[#043927] hover:text-white disabled:opacity-60"
                >
                  {savingPassword ? "Updating..." : "Update Password"}
                </button>
              </form>
            </section>

            {/* Quick Property Links */}
            <section className="rounded-3xl border border-[#C9A45C]/35 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#043927]">
                <Building2 className="h-4 w-4 text-[#C9A45C]" />
                Explore Dholera SIR
              </div>
              <div className="mt-4 space-y-2.5">
                <Link
                  href="/projects"
                  className="flex items-center justify-between rounded-xl border border-gray-200 px-4 py-3 text-sm font-medium text-[#043927] transition hover:border-[#C9A45C] hover:bg-[#faf8f2]"
                >
                  <span>Browse Active Projects</span>
                  <ArrowRight className="h-4 w-4 text-[#C9A45C]" />
                </Link>
                <Link
                  href="/bulk-land"
                  className="flex items-center justify-between rounded-xl border border-gray-200 px-4 py-3 text-sm font-medium text-[#043927] transition hover:border-[#C9A45C] hover:bg-[#faf8f2]"
                >
                  <span>Bulk Land Opportunities</span>
                  <ArrowRight className="h-4 w-4 text-[#C9A45C]" />
                </Link>
                <Link
                  href="/#contact"
                  className="flex items-center justify-between rounded-xl border border-gray-200 px-4 py-3 text-sm font-medium text-[#043927] transition hover:border-[#C9A45C] hover:bg-[#faf8f2]"
                >
                  <span>Book a Guided Site Visit</span>
                  <ArrowRight className="h-4 w-4 text-[#C9A45C]" />
                </Link>
              </div>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
