"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  Handshake,
  KeyRound,
  LandPlot,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserX,
  Users,
  X,
} from "lucide-react";

import API_URL from "@/lib/api";
import { getToken, removeToken } from "@/lib/auth";

interface CustomerSummary {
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
  inquiry_count: number;
  sell_property_count: number;
  channel_partner_count: number;
  otp_count: number;
}

interface CustomerInquiry {
  id: number;
  project_id: number | null;
  name: string;
  email: string | null;
  phone: string;
  city: string | null;
  message: string | null;
  status: string;
  created_at: string;
}

interface CustomerSellProperty {
  id: number;
  land_type: string;
  location: string;
  land_size: number;
  price_per_sq_yard: number;
  expected_total_price: number;
  na_status: string;
  tp: string;
  message: string | null;
  status: string;
  admin_notes: string | null;
  created_at: string;
}

interface CustomerChannelPartner {
  id: number;
  company: string | null;
  experience: string | null;
  city: string | null;
  message: string | null;
  status: string;
  created_at: string;
}

interface CustomerOtpLog {
  id: number;
  purpose: string;
  attempts: number;
  is_used: boolean;
  expires_at: string;
  created_at: string;
}

interface CustomerDetail extends Omit<
  CustomerSummary,
  "inquiry_count" | "sell_property_count" | "channel_partner_count" | "otp_count"
> {
  inquiries: CustomerInquiry[];
  sell_properties: CustomerSellProperty[];
  channel_partners: CustomerChannelPartner[];
  otp_logs: CustomerOtpLog[];
}

function formatDateTime(value?: string | null): string {
  if (!value) return "Never";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "CU";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function AdminCustomersPage() {
  const router = useRouter();

  const [customers, setCustomers] = useState<CustomerSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [verifiedFilter, setVerifiedFilter] = useState<
    "all" | "verified" | "unverified"
  >("all");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "active" | "disabled"
  >("all");

  const [selectedCustomer, setSelectedCustomer] =
    useState<CustomerDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");
  const [actionId, setActionId] = useState<number | null>(null);

  const loadCustomers = useCallback(async () => {
    const token = getToken();
    if (!token) {
      router.replace("/admin/login");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/api/customer-auth/admin/customers`,
        {
          method: "GET",
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        }
      );

      if (response.status === 401) {
        removeToken();
        router.replace("/admin/login");
        return;
      }

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error(
            `Customer Admin API (/api/customer-auth/admin/customers) is not live yet on ${API_URL}. Please deploy/restart the backend server.`
          );
        }
        throw new Error(`Failed to load customers (${response.status})`);
      }

      const data = await response.json();
      setCustomers(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Load customers error:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load customer records."
      );
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadCustomers();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadCustomers]);

  async function openCustomerDetail(customerId: number) {
    const token = getToken();
    if (!token) {
      router.replace("/admin/login");
      return;
    }

    try {
      setDetailLoading(true);
      setDetailError("");
      const response = await fetch(
        `${API_URL}/api/customer-auth/admin/customers/${customerId}`,
        {
          method: "GET",
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        }
      );

      if (response.status === 401) {
        removeToken();
        router.replace("/admin/login");
        return;
      }

      if (!response.ok) {
        throw new Error("Unable to fetch complete customer profile.");
      }

      const data = (await response.json()) as CustomerDetail;
      setSelectedCustomer(data);
    } catch (err) {
      setDetailError(
        err instanceof Error ? err.message : "Failed to load customer details."
      );
    } finally {
      setDetailLoading(false);
    }
  }

  async function handleToggleField(
    customerId: number,
    patch: { is_active?: boolean; is_verified?: boolean }
  ) {
    const token = getToken();
    if (!token) {
      router.replace("/admin/login");
      return;
    }

    try {
      setActionId(customerId);
      const response = await fetch(
        `${API_URL}/api/customer-auth/admin/customers/${customerId}`,
        {
          method: "PATCH",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(patch),
        }
      );

      if (response.status === 401) {
        removeToken();
        router.replace("/admin/login");
        return;
      }

      if (!response.ok) {
        throw new Error("Failed to update customer status.");
      }

      const updated = await response.json();

      setCustomers((prev) =>
        prev.map((c) =>
          c.id === customerId
            ? {
                ...c,
                is_active: updated.is_active,
                is_verified: updated.is_verified,
                updated_at: updated.updated_at,
              }
            : c
        )
      );

      setSelectedCustomer((prev) =>
        prev && prev.id === customerId
          ? {
              ...prev,
              is_active: updated.is_active,
              is_verified: updated.is_verified,
              updated_at: updated.updated_at,
            }
          : prev
      );
    } catch (err) {
      alert(
        err instanceof Error ? err.message : "Unable to update customer."
      );
    } finally {
      setActionId(null);
    }
  }

  async function handleDeleteCustomer(customerId: number, name: string) {
    const confirmed = window.confirm(
      `Permanently delete customer account "${name}"? This cannot be undone.`
    );
    if (!confirmed) return;

    const token = getToken();
    if (!token) {
      router.replace("/admin/login");
      return;
    }

    try {
      setActionId(customerId);
      const response = await fetch(
        `${API_URL}/api/customer-auth/admin/customers/${customerId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 401) {
        removeToken();
        router.replace("/admin/login");
        return;
      }

      if (!response.ok) {
        throw new Error("Failed to delete customer account.");
      }

      setCustomers((prev) => prev.filter((c) => c.id !== customerId));
      if (selectedCustomer?.id === customerId) {
        setSelectedCustomer(null);
      }
    } catch (err) {
      alert(
        err instanceof Error ? err.message : "Unable to delete customer."
      );
    } finally {
      setActionId(null);
    }
  }

  const filteredCustomers = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return customers.filter((c) => {
      if (verifiedFilter === "verified" && !c.is_verified) return false;
      if (verifiedFilter === "unverified" && c.is_verified) return false;
      if (statusFilter === "active" && !c.is_active) return false;
      if (statusFilter === "disabled" && c.is_active) return false;

      if (!q) return true;
      return (
        c.full_name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        (c.phone && c.phone.toLowerCase().includes(q)) ||
        (c.city && c.city.toLowerCase().includes(q)) ||
        (c.preferred_interest &&
          c.preferred_interest.toLowerCase().includes(q)) ||
        (c.budget_range && c.budget_range.toLowerCase().includes(q))
      );
    });
  }, [customers, searchQuery, verifiedFilter, statusFilter]);

  const stats = useMemo(() => {
    return {
      total: customers.length,
      verified: customers.filter((c) => c.is_verified).length,
      active: customers.filter((c) => c.is_active).length,
      withActivity: customers.filter(
        (c) =>
          c.inquiry_count + c.sell_property_count + c.channel_partner_count > 0
      ).length,
    };
  }, [customers]);

  function handleExportCsv() {
    const headers = [
      "ID",
      "Full Name",
      "Email",
      "Phone",
      "City",
      "Preferred Interest",
      "Budget Range",
      "Verified",
      "Active",
      "Inquiries",
      "Sell Requests",
      "Channel Partner Apps",
      "Last Login",
      "Registered At",
    ];
    const escapeCell = (val: string | number | boolean | null | undefined) => {
      const s = val === null || val === undefined ? "" : String(val);
      return `"${s.replace(/"/g, '""')}"`;
    };
    const rows = filteredCustomers.map((c) =>
      [
        c.id,
        c.full_name,
        c.email,
        c.phone || "",
        c.city || "",
        c.preferred_interest || "",
        c.budget_range || "",
        c.is_verified ? "Yes" : "No",
        c.is_active ? "Active" : "Disabled",
        c.inquiry_count,
        c.sell_property_count,
        c.channel_partner_count,
        c.last_login_at || "",
        c.created_at,
      ]
        .map(escapeCell)
        .join(",")
    );

    const csv = [headers.map(escapeCell).join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `hr-realty-customers-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="min-h-screen bg-[#f5f5f2] text-[#111111]">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-6 sm:px-8">
          <div>
            <Link
              href="/admin"
              className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#043927] hover:text-[#b2965d]"
            >
              <ArrowLeft size={14} />
              Back to Admin Panel
            </Link>
            <h1 className="text-2xl font-bold text-[#043927] sm:text-3xl">
              Customer Directory &amp; Full Profiles
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              View all registered customer accounts, verification status,
              preferences, OTP logs, inquiries, and property submissions.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={filteredCustomers.length === 0}
              className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-xs font-semibold text-[#043927] transition hover:border-[#C9A45C] disabled:opacity-50"
            >
              <Download size={15} />
              Export CSV
            </button>

            <button
              type="button"
              onClick={() => void loadCustomers()}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl bg-[#043927] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#065239] disabled:opacity-60"
            >
              <RefreshCw
                size={15}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        {/* Stats Row */}
        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-xs">
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
              Total Customers
            </p>
            <p className="mt-2 text-3xl font-bold text-[#043927]">
              {stats.total}
            </p>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-xs">
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
              OTP Verified
            </p>
            <p className="mt-2 text-3xl font-bold text-emerald-700">
              {stats.verified}
            </p>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-xs">
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
              Active Accounts
            </p>
            <p className="mt-2 text-3xl font-bold text-[#043927]">
              {stats.active}
            </p>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-xs">
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
              With Inquiries / Leads
            </p>
            <p className="mt-2 text-3xl font-bold text-[#b2965d]">
              {stats.withActivity}
            </p>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-xs md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search
              size={16}
              className="pointer-events-none absolute left-3.5 top-3 text-gray-400"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, email, phone, city, property interest, or budget..."
              className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[#043927] focus:bg-white"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <select
              value={verifiedFilter}
              onChange={(e) =>
                setVerifiedFilter(
                  e.target.value as "all" | "verified" | "unverified"
                )
              }
              aria-label="Filter by verification"
              className="rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-xs font-semibold text-gray-700 outline-none focus:border-[#043927]"
            >
              <option value="all">All Verification</option>
              <option value="verified">Verified Only</option>
              <option value="unverified">Unverified Only</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(
                  e.target.value as "all" | "active" | "disabled"
                )
              }
              aria-label="Filter by status"
              className="rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-xs font-semibold text-gray-700 outline-none focus:border-[#043927]"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="disabled">Disabled</option>
            </select>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="rounded-2xl border border-gray-200 bg-white py-20 text-center">
            <RefreshCw
              size={30}
              className="mx-auto animate-spin text-[#043927]"
            />
            <p className="mt-3 text-sm text-gray-500">
              Loading customer records...
            </p>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && filteredCustomers.length === 0 && (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white py-20 text-center">
            <Users size={40} className="mx-auto text-gray-300" />
            <p className="mt-3 text-base font-semibold text-gray-700">
              No customers found
            </p>
            <p className="mt-1 text-xs text-gray-500">
              Registered customers will appear here automatically.
            </p>
          </div>
        )}

        {/* Customer Cards List */}
        {!loading && filteredCustomers.length > 0 && (
          <div className="grid gap-4 md:grid-cols-2">
            {filteredCustomers.map((cust) => {
              const totalActivity =
                cust.inquiry_count +
                cust.sell_property_count +
                cust.channel_partner_count;

              return (
                <article
                  key={cust.id}
                  className="flex flex-col justify-between rounded-2xl border border-gray-200 bg-white p-5 shadow-xs transition hover:border-[#C9A45C]/60 hover:shadow-md"
                >
                  <div>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-center gap-3.5">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#043927] text-sm font-bold text-[#C9A45C]">
                          {getInitials(cust.full_name)}
                        </div>
                        <div className="min-w-0">
                          <h2 className="truncate text-base font-bold text-[#043927]">
                            {cust.full_name}
                          </h2>
                          <p className="text-xs text-gray-400">
                            Customer #{cust.id} • Joined{" "}
                            {formatDateTime(cust.created_at)}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                            cust.is_verified
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          {cust.is_verified ? (
                            <ShieldCheck size={12} />
                          ) : (
                            <ShieldAlert size={12} />
                          )}
                          {cust.is_verified ? "Verified" : "Unverified"}
                        </span>

                        <span
                          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                            cust.is_active
                              ? "bg-[#043927]/10 text-[#043927]"
                              : "bg-red-50 text-red-700"
                          }`}
                        >
                          {cust.is_active ? "Active" : "Disabled"}
                        </span>
                      </div>
                    </div>

                    {/* Contact & Preferences Grid */}
                    <div className="mt-4 grid gap-2 rounded-xl bg-gray-50 p-3.5 text-xs text-gray-700 sm:grid-cols-2">
                      <div className="flex items-center gap-2 truncate">
                        <Mail size={14} className="shrink-0 text-[#b2965d]" />
                        <span className="truncate">{cust.email}</span>
                      </div>

                      <div className="flex items-center gap-2 truncate">
                        <Phone size={14} className="shrink-0 text-[#b2965d]" />
                        <span>{cust.phone || "Not provided"}</span>
                      </div>

                      <div className="flex items-center gap-2 truncate">
                        <MapPin size={14} className="shrink-0 text-[#b2965d]" />
                        <span>{cust.city || "City not set"}</span>
                      </div>

                      <div className="flex items-center gap-2 truncate">
                        <Clock size={14} className="shrink-0 text-[#b2965d]" />
                        <span className="truncate">
                          Last login: {formatDateTime(cust.last_login_at)}
                        </span>
                      </div>
                    </div>

                    {/* Investment Preferences */}
                    {(cust.preferred_interest || cust.budget_range) && (
                      <div className="mt-3 flex flex-wrap gap-2 text-xs">
                        {cust.preferred_interest && (
                          <span className="rounded-lg border border-[#C9A45C]/40 bg-[#faf7ef] px-2.5 py-1 font-medium text-[#043927]">
                            Interest: {cust.preferred_interest}
                          </span>
                        )}
                        {cust.budget_range && (
                          <span className="rounded-lg border border-gray-200 bg-gray-50 px-2.5 py-1 font-medium text-gray-700">
                            Budget: {cust.budget_range}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Activity Counts */}
                    <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] font-medium text-gray-500">
                      <span className="rounded-md bg-blue-50 px-2 py-1 text-blue-700">
                        {cust.inquiry_count} Inquiries
                      </span>
                      <span className="rounded-md bg-amber-50 px-2 py-1 text-amber-800">
                        {cust.sell_property_count} Sell Listings
                      </span>
                      <span className="rounded-md bg-purple-50 px-2 py-1 text-purple-700">
                        {cust.channel_partner_count} Partner Apps
                      </span>
                      <span className="rounded-md bg-gray-100 px-2 py-1 text-gray-700">
                        {cust.otp_count} OTP Events
                      </span>
                      {totalActivity > 0 && (
                        <span className="ml-auto font-semibold text-[#043927]">
                          {totalActivity} Linked Lead{totalActivity > 1 ? "s" : ""}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Card Footer Actions */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-3.5">
                    <button
                      type="button"
                      onClick={() => void openCustomerDetail(cust.id)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#043927] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#065239]"
                    >
                      <Eye size={14} />
                      View Whole Data
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={actionId === cust.id}
                        onClick={() =>
                          void handleToggleField(cust.id, {
                            is_active: !cust.is_active,
                          })
                        }
                        title={
                          cust.is_active ? "Disable account" : "Enable account"
                        }
                        className="inline-flex items-center gap-1 rounded-xl border border-gray-200 px-3 py-2 text-xs font-medium text-gray-700 transition hover:border-[#043927] disabled:opacity-50"
                      >
                        {cust.is_active ? (
                          <>
                            <UserX size={14} className="text-amber-600" />
                            Disable
                          </>
                        ) : (
                          <>
                            <UserCheck size={14} className="text-emerald-600" />
                            Enable
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        disabled={actionId === cust.id}
                        onClick={() =>
                          void handleDeleteCustomer(cust.id, cust.full_name)
                        }
                        aria-label={`Delete ${cust.full_name}`}
                        className="inline-flex items-center rounded-xl border border-red-200 p-2 text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Full Customer Detail Modal */}
      {(detailLoading || detailError || selectedCustomer) && (
        <div className="fixed inset-0 z-[1200] flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-[#043927] px-6 py-5 text-white">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C9A45C]">
                  Customer 360° Record
                </p>
                <h2 className="mt-0.5 text-xl font-bold">
                  {selectedCustomer
                    ? `${selectedCustomer.full_name} (#${selectedCustomer.id})`
                    : "Loading Customer Profile..."}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedCustomer(null);
                  setDetailError("");
                }}
                aria-label="Close customer details"
                className="rounded-full bg-white/10 p-2 text-white transition hover:bg-white/20"
              >
                <X size={18} />
              </button>
            </div>

            {detailLoading && (
              <div className="py-20 text-center">
                <RefreshCw
                  size={28}
                  className="mx-auto animate-spin text-[#043927]"
                />
                <p className="mt-3 text-sm text-gray-500">
                  Fetching all customer records &amp; linked submissions...
                </p>
              </div>
            )}

            {detailError && !detailLoading && (
              <div className="p-6 text-sm text-red-700">{detailError}</div>
            )}

            {selectedCustomer && !detailLoading && (
              <div className="space-y-6 p-6">
                {/* Core Profile Fields */}
                <div className="grid gap-4 rounded-2xl border border-gray-200 bg-gray-50 p-5 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                      Full Name
                    </p>
                    <p className="mt-1 text-sm font-bold text-gray-900">
                      {selectedCustomer.full_name}
                    </p>
                  </div>

                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                      Email Address
                    </p>
                    <p className="mt-1 break-all text-sm font-medium text-gray-900">
                      {selectedCustomer.email}
                    </p>
                  </div>

                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                      Phone Number
                    </p>
                    <p className="mt-1 text-sm font-medium text-gray-900">
                      {selectedCustomer.phone || "Not provided"}
                    </p>
                  </div>

                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                      City
                    </p>
                    <p className="mt-1 text-sm font-medium text-gray-900">
                      {selectedCustomer.city || "Not provided"}
                    </p>
                  </div>

                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                      Property Interest
                    </p>
                    <p className="mt-1 text-sm font-medium text-[#043927]">
                      {selectedCustomer.preferred_interest || "Not specified"}
                    </p>
                  </div>

                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                      Budget Range
                    </p>
                    <p className="mt-1 text-sm font-medium text-gray-900">
                      {selectedCustomer.budget_range || "Not specified"}
                    </p>
                  </div>

                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                      Registered On
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-gray-700">
                      <Calendar size={13} className="text-[#C9A45C]" />
                      {formatDateTime(selectedCustomer.created_at)}
                    </p>
                  </div>

                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                      Last Login
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-gray-700">
                      <Clock size={13} className="text-[#C9A45C]" />
                      {formatDateTime(selectedCustomer.last_login_at)}
                    </p>
                  </div>

                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                      Last Updated
                    </p>
                    <p className="mt-1 text-xs text-gray-700">
                      {formatDateTime(selectedCustomer.updated_at)}
                    </p>
                  </div>
                </div>

                {/* Admin Quick Controls */}
                <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#C9A45C]/35 bg-[#faf8f2] px-5 py-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#043927]">
                    Account Controls:
                  </span>
                  <button
                    type="button"
                    disabled={actionId === selectedCustomer.id}
                    onClick={() =>
                      void handleToggleField(selectedCustomer.id, {
                        is_verified: !selectedCustomer.is_verified,
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#043927] transition hover:border-[#043927]"
                  >
                    <CheckCircle2
                      size={14}
                      className={
                        selectedCustomer.is_verified
                          ? "text-emerald-600"
                          : "text-gray-400"
                      }
                    />
                    {selectedCustomer.is_verified
                      ? "Mark Unverified"
                      : "Mark Verified"}
                  </button>

                  <button
                    type="button"
                    disabled={actionId === selectedCustomer.id}
                    onClick={() =>
                      void handleToggleField(selectedCustomer.id, {
                        is_active: !selectedCustomer.is_active,
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#043927] transition hover:border-[#043927]"
                  >
                    {selectedCustomer.is_active ? (
                      <>
                        <UserX size={14} className="text-amber-600" />
                        Disable Account
                      </>
                    ) : (
                      <>
                        <UserCheck size={14} className="text-emerald-600" />
                        Activate Account
                      </>
                    )}
                  </button>
                </div>

                {/* Linked Inquiries */}
                <div className="space-y-2.5">
                  <h3 className="flex items-center gap-2 text-sm font-bold text-[#043927]">
                    <MessageSquare size={16} className="text-[#C9A45C]" />
                    Project &amp; General Inquiries (
                    {selectedCustomer.inquiries.length})
                  </h3>

                  {selectedCustomer.inquiries.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-gray-200 p-4 text-xs text-gray-500">
                      No inquiries matched this customer&apos;s email or phone.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {selectedCustomer.inquiries.map((inq) => (
                        <div
                          key={inq.id}
                          className="rounded-xl border border-gray-200 bg-white p-3.5 text-xs"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-bold text-[#043927]">
                              Inquiry #{inq.id}
                              {inq.project_id
                                ? ` · Project #${inq.project_id}`
                                : ""}
                            </span>
                            <span className="rounded-full bg-gray-100 px-2.5 py-0.5 font-semibold uppercase text-gray-700">
                              {inq.status}
                            </span>
                          </div>
                          {inq.message && (
                            <p className="mt-1.5 text-gray-600">
                              {inq.message}
                            </p>
                          )}
                          <p className="mt-1.5 text-[11px] text-gray-400">
                            {formatDateTime(inq.created_at)}
                            {inq.city ? ` • ${inq.city}` : ""}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Linked Sell Property Submissions */}
                <div className="space-y-2.5">
                  <h3 className="flex items-center gap-2 text-sm font-bold text-[#043927]">
                    <LandPlot size={16} className="text-[#C9A45C]" />
                    Sell Property Submissions (
                    {selectedCustomer.sell_properties.length})
                  </h3>

                  {selectedCustomer.sell_properties.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-gray-200 p-4 text-xs text-gray-500">
                      No sell-property listings matched this customer.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {selectedCustomer.sell_properties.map((sp) => (
                        <div
                          key={sp.id}
                          className="rounded-xl border border-gray-200 bg-white p-3.5 text-xs"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-bold text-[#043927]">
                              {sp.land_type} · {sp.location}
                            </span>
                            <span className="rounded-full bg-amber-50 px-2.5 py-0.5 font-semibold uppercase text-amber-800">
                              {sp.status}
                            </span>
                          </div>
                          <p className="mt-1 text-gray-600">
                            Size: {sp.land_size.toLocaleString("en-IN")} Sq.
                            Yd. • Expected: ₹
                            {sp.expected_total_price.toLocaleString("en-IN")} •
                            NA: {sp.na_status} • TP: {sp.tp}
                          </p>
                          <p className="mt-1 text-[11px] text-gray-400">
                            Submitted {formatDateTime(sp.created_at)}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Linked Channel Partner Applications */}
                <div className="space-y-2.5">
                  <h3 className="flex items-center gap-2 text-sm font-bold text-[#043927]">
                    <Handshake size={16} className="text-[#C9A45C]" />
                    Channel Partner Applications (
                    {selectedCustomer.channel_partners.length})
                  </h3>

                  {selectedCustomer.channel_partners.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-gray-200 p-4 text-xs text-gray-500">
                      No channel partner applications matched this customer.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {selectedCustomer.channel_partners.map((cp) => (
                        <div
                          key={cp.id}
                          className="rounded-xl border border-gray-200 bg-white p-3.5 text-xs"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="flex items-center gap-1.5 font-bold text-[#043927]">
                              <Building2 size={13} />
                              {cp.company || "Individual Partner"}
                            </span>
                            <span className="rounded-full bg-gray-100 px-2.5 py-0.5 font-semibold uppercase text-gray-700">
                              {cp.status}
                            </span>
                          </div>
                          <p className="mt-1 text-gray-600">
                            Experience: {cp.experience || "N/A"} • City:{" "}
                            {cp.city || "N/A"}
                          </p>
                          <p className="mt-1 text-[11px] text-gray-400">
                            {formatDateTime(cp.created_at)}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* OTP Verification History */}
                <div className="space-y-2.5">
                  <h3 className="flex items-center gap-2 text-sm font-bold text-[#043927]">
                    <KeyRound size={16} className="text-[#C9A45C]" />
                    Recent OTP Verification Logs (
                    {selectedCustomer.otp_logs.length})
                  </h3>

                  {selectedCustomer.otp_logs.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-gray-200 p-4 text-xs text-gray-500">
                      No OTP logs recorded.
                    </p>
                  ) : (
                    <div className="overflow-x-auto rounded-xl border border-gray-200">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-gray-50 text-[11px] uppercase tracking-wider text-gray-500">
                          <tr>
                            <th className="px-3 py-2">Purpose</th>
                            <th className="px-3 py-2">Status</th>
                            <th className="px-3 py-2">Attempts</th>
                            <th className="px-3 py-2">Created</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {selectedCustomer.otp_logs.map((otp) => (
                            <tr key={otp.id}>
                              <td className="px-3 py-2 font-semibold capitalize text-gray-800">
                                {otp.purpose.replace(/_/g, " ")}
                              </td>
                              <td className="px-3 py-2">
                                <span
                                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                    otp.is_used
                                      ? "bg-emerald-50 text-emerald-700"
                                      : "bg-amber-50 text-amber-700"
                                  }`}
                                >
                                  {otp.is_used ? "Used / Verified" : "Active / Pending"}
                                </span>
                              </td>
                              <td className="px-3 py-2 text-gray-600">
                                {otp.attempts}
                              </td>
                              <td className="px-3 py-2 text-gray-500">
                                {formatDateTime(otp.created_at)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
