"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Building2,
  Clock,
  FileCheck2,
  LandPlot,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  Save,
  Search,
  Trash2,
  TrendingUp,
} from "lucide-react";

import API_URL from "@/lib/api";
import { getToken, removeToken } from "@/lib/auth";

interface SellPropertyListing {
  id: number;
  name: string;
  phone: string;
  email: string | null;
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
  updated_at: string;
}

const STATUS_OPTIONS = [
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "qualified", label: "Qualified" },
  { value: "closed", label: "Closed" },
];

function formatInr(amount: number) {
  if (!Number.isFinite(amount)) return "₹0";
  return `₹${amount.toLocaleString("en-IN")}`;
}

function statusBadgeClass(status: string) {
  switch (status.toLowerCase()) {
    case "new":
      return "bg-blue-100 text-blue-700";
    case "contacted":
      return "bg-yellow-100 text-yellow-700";
    case "qualified":
      return "bg-green-100 text-green-700";
    case "closed":
      return "bg-gray-200 text-gray-700";
    default:
      return "bg-gray-100 text-gray-600";
  }
}

export default function SellPropertiesAdminPage() {
  const router = useRouter();
  const [listings, setListings] = useState<SellPropertyListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [notesDraft, setNotesDraft] = useState<Record<number, string>>({});
  const [savingId, setSavingId] = useState<number | null>(null);

  const fetchListingsData = useCallback(async () => {
    const token = getToken();
    if (!token) {
      router.replace("/admin/login");
      return null;
    }

    const response = await fetch(`${API_URL}/api/sell-properties`, {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });

    if (response.status === 401) {
      removeToken();
      router.replace("/admin/login");
      return null;
    }

    if (!response.ok) {
      const text = await response.text();
      console.error("Sell properties API error:", response.status, text);
      throw new Error(
        `Failed to load sell property requests (${response.status})`
      );
    }

    const data = await response.json();
    if (!Array.isArray(data)) {
      throw new Error("Invalid response from sell properties API");
    }

    return data as SellPropertyListing[];
  }, [router]);

  const applyListingsData = useCallback((data: SellPropertyListing[]) => {
    setListings(data);
    const initialNotes: Record<number, string> = {};
    for (const item of data) {
      initialNotes[item.id] = item.admin_notes || "";
    }
    setNotesDraft(initialNotes);
  }, []);

  const loadListings = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const data = await fetchListingsData();
      if (data) {
        applyListingsData(data);
      }
    } catch (err) {
      console.error("Load sell properties error:", err);
      setError(
        "Unable to load property submissions. Please check the backend."
      );
    } finally {
      setLoading(false);
    }
  }, [fetchListingsData, applyListingsData]);

  useEffect(() => {
    let active = true;

    async function init() {
      try {
        const data = await fetchListingsData();
        if (!active) return;
        if (data) {
          applyListingsData(data);
        }
      } catch (err) {
        if (!active) return;
        console.error("Load sell properties error:", err);
        setError(
          "Unable to load property submissions. Please check the backend."
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    init();

    return () => {
      active = false;
    };
  }, [fetchListingsData, applyListingsData]);

  async function updateListing(
    id: number,
    payload: { status?: string; admin_notes?: string }
  ) {
    try {
      setSavingId(id);
      const token = getToken();
      if (!token) {
        router.replace("/admin/login");
        return;
      }

      const response = await fetch(`${API_URL}/api/sell-properties/${id}`, {
        method: "PATCH",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (response.status === 401) {
        removeToken();
        router.replace("/admin/login");
        return;
      }

      if (!response.ok) {
        throw new Error("Failed to update listing");
      }

      const updated: SellPropertyListing = await response.json();
      setListings((prev) =>
        prev.map((item) => (item.id === id ? updated : item))
      );
      setNotesDraft((prev) => ({
        ...prev,
        [id]: updated.admin_notes || "",
      }));
    } catch (err) {
      console.error("Update listing error:", err);
      alert("Unable to update property listing.");
    } finally {
      setSavingId(null);
    }
  }

  async function deleteListing(id: number) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this property submission?"
    );
    if (!confirmed) return;

    try {
      const token = getToken();
      if (!token) {
        router.replace("/admin/login");
        return;
      }

      const response = await fetch(`${API_URL}/api/sell-properties/${id}`, {
        method: "DELETE",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 401) {
        removeToken();
        router.replace("/admin/login");
        return;
      }

      if (!response.ok) {
        throw new Error("Failed to delete listing");
      }

      setListings((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      console.error("Delete listing error:", err);
      alert("Unable to delete property submission.");
    }
  }

  const filteredListings = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return listings.filter((item) => {
      if (
        statusFilter !== "all" &&
        item.status.toLowerCase() !== statusFilter
      ) {
        return false;
      }

      if (!query) return true;

      const haystack = [
        item.name,
        item.phone,
        item.email,
        item.location,
        item.land_type,
        item.na_status,
        item.tp,
        item.message,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return haystack.includes(query);
    });
  }, [listings, searchQuery, statusFilter]);

  const counts = useMemo(() => {
    return {
      total: listings.length,
      newCount: listings.filter((i) => i.status === "new").length,
      contacted: listings.filter((i) => i.status === "contacted").length,
      qualified: listings.filter((i) => i.status === "qualified").length,
    };
  }, [listings]);

  return (
    <main className="min-h-screen bg-gray-50 px-6 py-10">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-[#043927]"
            >
              <ArrowLeft size={16} />
              Back to Dashboard
            </Link>

            <p className="mt-4 text-sm font-semibold uppercase tracking-[0.2em] text-[#b2965d]">
              Admin
            </p>

            <h1 className="mt-2 text-3xl font-semibold text-[#043927] md:text-4xl">
              Sell Property Requests
            </h1>

            <p className="mt-2 text-gray-500">
              Review and manage land &amp; property submissions from owners.
            </p>
          </div>

          <button
            type="button"
            onClick={loadListings}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#043927] px-5 py-3 font-medium text-white transition hover:bg-[#b2965d] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {/* Summary Stats */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
              Total Requests
            </p>
            <p className="mt-2 text-3xl font-bold text-[#043927]">
              {counts.total}
            </p>
          </div>
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
              New
            </p>
            <p className="mt-2 text-3xl font-bold text-blue-700">
              {counts.newCount}
            </p>
          </div>
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
              Contacted
            </p>
            <p className="mt-2 text-3xl font-bold text-yellow-700">
              {counts.contacted}
            </p>
          </div>
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
              Qualified
            </p>
            <p className="mt-2 text-3xl font-bold text-green-700">
              {counts.qualified}
            </p>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search
              size={17}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by owner name, phone, location, land type, TP..."
              className="w-full rounded-xl border border-gray-200 py-2.5 pl-11 pr-4 text-sm text-gray-800 outline-none focus:border-[#b2965d]"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-[#043927] outline-none focus:border-[#b2965d]"
          >
            <option value="all">All Statuses</option>
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-5 text-red-700">
            <p className="font-semibold">Error</p>
            <p className="mt-1 text-sm">{error}</p>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="rounded-3xl bg-white p-12 text-center shadow-sm">
            <RefreshCw
              size={30}
              className="mx-auto animate-spin text-[#b2965d]"
            />
            <p className="mt-4 text-gray-500">
              Loading property submissions...
            </p>
          </div>
        )}

        {/* Empty */}
        {!loading && filteredListings.length === 0 && !error && (
          <div className="rounded-3xl bg-white p-16 text-center shadow-sm">
            <LandPlot size={42} className="mx-auto text-gray-300" />
            <h2 className="mt-5 text-xl font-semibold text-[#043927]">
              No property submissions found
            </h2>
            <p className="mt-2 text-gray-500">
              {listings.length === 0
                ? "New submissions from the Sell Your Property page will appear here."
                : "Try adjusting your search or status filter."}
            </p>
          </div>
        )}

        {/* Listings */}
        {!loading && filteredListings.length > 0 && (
          <div className="space-y-5">
            {filteredListings.map((listing) => (
              <div
                key={listing.id}
                className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm transition hover:shadow-md"
              >
                {/* Top */}
                <div className="flex flex-col justify-between gap-4 md:flex-row">
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <h2 className="text-xl font-semibold text-[#043927]">
                        {listing.name}
                      </h2>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusBadgeClass(
                          listing.status
                        )}`}
                      >
                        {listing.status}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm text-gray-400">
                      Submission #{listing.id} • {listing.land_type}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 text-sm text-gray-400">
                    <Clock size={16} />
                    {new Date(listing.created_at).toLocaleString()}
                  </div>
                </div>

                {/* Contact Row */}
                <div className="mt-6 grid gap-3 md:grid-cols-3">
                  <a
                    href={`tel:${listing.phone}`}
                    className="flex items-center gap-3 rounded-xl bg-gray-50 p-4 transition hover:bg-[#043927]/5"
                  >
                    <Phone size={18} className="text-[#b2965d]" />
                    <div>
                      <p className="text-xs text-gray-400">Phone</p>
                      <p className="font-medium text-[#043927]">
                        {listing.phone}
                      </p>
                    </div>
                  </a>

                  <a
                    href={listing.email ? `mailto:${listing.email}` : undefined}
                    className="flex items-center gap-3 rounded-xl bg-gray-50 p-4 transition hover:bg-[#043927]/5"
                  >
                    <Mail size={18} className="text-[#b2965d]" />
                    <div>
                      <p className="text-xs text-gray-400">Email</p>
                      <p className="break-all font-medium text-[#043927]">
                        {listing.email || "Not provided"}
                      </p>
                    </div>
                  </a>

                  <div className="flex items-center gap-3 rounded-xl bg-gray-50 p-4">
                    <MapPin size={18} className="text-[#b2965d]" />
                    <div>
                      <p className="text-xs text-gray-400">Location</p>
                      <p className="font-medium text-[#043927]">
                        {listing.location}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Land Metrics */}
                <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                  <div className="rounded-2xl border border-gray-100 p-4">
                    <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-gray-400">
                      <Building2 size={14} className="text-[#b2965d]" />
                      Land Type
                    </div>
                    <p className="mt-1.5 font-semibold text-[#043927]">
                      {listing.land_type}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-gray-100 p-4">
                    <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-gray-400">
                      <LandPlot size={14} className="text-[#b2965d]" />
                      Land Size
                    </div>
                    <p className="mt-1.5 font-semibold text-[#043927]">
                      {listing.land_size.toLocaleString("en-IN")} Sq. Yard
                    </p>
                  </div>

                  <div className="rounded-2xl border border-gray-100 p-4">
                    <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-gray-400">
                      <TrendingUp size={14} className="text-[#b2965d]" />
                      Rate / Sq. Yard
                    </div>
                    <p className="mt-1.5 font-semibold text-[#043927]">
                      {formatInr(listing.price_per_sq_yard)}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#b2965d]/30 bg-[#fafaf8] p-4">
                    <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-gray-500">
                      <TrendingUp size={14} className="text-[#043927]" />
                      Expected Total
                    </div>
                    <p className="mt-1.5 font-bold text-[#043927]">
                      {formatInr(listing.expected_total_price)}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-gray-100 p-4">
                    <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-gray-400">
                      <FileCheck2 size={14} className="text-[#b2965d]" />
                      NA / TP
                    </div>
                    <p className="mt-1.5 font-semibold text-[#043927]">
                      NA: {listing.na_status} • TP {listing.tp}
                    </p>
                  </div>
                </div>

                {/* Seller Message */}
                {listing.message && (
                  <div className="mt-5 rounded-2xl border border-gray-100 p-5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                      Additional Information
                    </p>
                    <p className="mt-2 whitespace-pre-line leading-7 text-gray-600">
                      {listing.message}
                    </p>
                  </div>
                )}

                {/* Admin Notes */}
                <div className="mt-5 rounded-2xl border border-gray-100 bg-gray-50/60 p-4">
                  <label
                    htmlFor={`notes-${listing.id}`}
                    className="block text-xs font-semibold uppercase tracking-wide text-gray-500"
                  >
                    Admin Notes
                  </label>
                  <div className="mt-2 flex flex-col gap-3 sm:flex-row">
                    <input
                      id={`notes-${listing.id}`}
                      type="text"
                      value={notesDraft[listing.id] ?? ""}
                      onChange={(e) =>
                        setNotesDraft((prev) => ({
                          ...prev,
                          [listing.id]: e.target.value,
                        }))
                      }
                      placeholder="Add internal follow-up notes..."
                      className="flex-1 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-800 outline-none focus:border-[#b2965d]"
                    />
                    <button
                      type="button"
                      disabled={savingId === listing.id}
                      onClick={() =>
                        updateListing(listing.id, {
                          admin_notes: notesDraft[listing.id] ?? "",
                        })
                      }
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#043927] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#b2965d] disabled:opacity-50"
                    >
                      <Save size={15} />
                      Save Note
                    </button>
                  </div>
                </div>

                {/* Actions */}
                <div className="mt-6 flex flex-col gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <select
                    value={listing.status}
                    disabled={savingId === listing.id}
                    onChange={(event) =>
                      updateListing(listing.id, {
                        status: event.target.value,
                      })
                    }
                    className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-[#043927] outline-none focus:border-[#b2965d]"
                  >
                    {STATUS_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() => deleteListing(listing.id)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-3 text-sm font-medium text-red-600 transition hover:bg-red-50"
                  >
                    <Trash2 size={17} />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
