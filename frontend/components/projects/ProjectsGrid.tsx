"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { CalendarDays, MapPin, Ruler, X } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";

import ProjectEnquiryForm from "@/components/projects/ProjectEnquiryForm";
import {
  getImageUrl,
  getProjects,
  SAMPLE_PROJECT,
  type Project,
} from "@/lib/projects";

type SortOption =
  | "newest"
  | "oldest"
  | "price-low"
  | "price-high"
  | "title";

const ITEMS_PER_PAGE = 6;
const SEEN_STORAGE_KEY = "hr_seen_projects";

const BUDGET_OPTIONS = [
  { value: "", label: "Any Budget" },
  { value: "0-2500000", label: "Under ₹25 Lac" },
  { value: "2500000-5000000", label: "₹25 Lac - ₹50 Lac" },
  { value: "5000000-10000000", label: "₹50 Lac - ₹1 Cr" },
  { value: "10000000-50000000", label: "₹1 Cr - ₹5 Cr" },
  { value: "50000000-9999999999", label: "Above ₹5 Cr" },
];

function parsePriceValue(priceText?: string | null): number | null {
  if (!priceText) return null;

  const normalized = priceText.toLowerCase().replace(/,/g, "").trim();
  const match = normalized.match(/(\d+(?:\.\d+)?)/);

  if (!match) return null;

  const baseNumber = parseFloat(match[1]);
  if (Number.isNaN(baseNumber)) return null;

  if (/\b(cr|crore|crores)\b/.test(normalized)) {
    return baseNumber * 10_000_000;
  }

  if (/\b(lac|lacs|lakh|lakhs)\b/.test(normalized)) {
    return baseNumber * 100_000;
  }

  if (/\b(k|thousand)\b/.test(normalized)) {
    return baseNumber * 1_000;
  }

  return baseNumber;
}

function toggleValue(list: string[], value: string): string[] {
  return list.includes(value)
    ? list.filter((item) => item !== value)
    : [...list, value];
}

const EMPTY_IDS: number[] = [];
const storageCache = new Map<string, { raw: string | null; ids: number[] }>();

function getStoredIdsSnapshot(key: string): number[] {
  if (typeof window === "undefined") return EMPTY_IDS;
  try {
    const raw = window.localStorage.getItem(key);
    const cached = storageCache.get(key);
    if (cached && cached.raw === raw) {
      return cached.ids;
    }
    const parsed = raw ? JSON.parse(raw) : [];
    const ids = Array.isArray(parsed)
      ? parsed.filter((item): item is number => typeof item === "number")
      : EMPTY_IDS;
    storageCache.set(key, { raw, ids });
    return ids;
  } catch {
    return EMPTY_IDS;
  }
}

function getServerSnapshot(): number[] {
  return EMPTY_IDS;
}

function subscribeStorage(key: string, onStoreChange: () => void) {
  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === key) {
      onStoreChange();
    }
  };
  const handleCustom = (event: Event) => {
    const customEvent = event as CustomEvent<string>;
    if (customEvent.detail === key) {
      onStoreChange();
    }
  };

  window.addEventListener("storage", handleStorage);
  window.addEventListener("hr-storage-update", handleCustom);

  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener("hr-storage-update", handleCustom);
  };
}

function writeStoredIds(key: string, ids: number[]) {
  try {
    const raw = JSON.stringify(ids);
    window.localStorage.setItem(key, raw);
    storageCache.set(key, { raw, ids });
    window.dispatchEvent(new CustomEvent("hr-storage-update", { detail: key }));
  } catch {
    // Ignore storage errors
  }
}

function useStoredIds(key: string): number[] {
  return useSyncExternalStore(
    (onStoreChange) => subscribeStorage(key, onStoreChange),
    () => getStoredIdsSnapshot(key),
    getServerSnapshot
  );
}

export default function ProjectsGrid() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Filter states
  const [locationQuery, setLocationQuery] = useState("");
  const [selectedHighlights, setSelectedHighlights] = useState<string[]>([]);
  const [selectedPropertyType, setSelectedPropertyType] = useState("");
  const [hideAlreadySeen, setHideAlreadySeen] = useState(false);
  const [selectedPossession, setSelectedPossession] = useState("");
  const [selectedBudget, setSelectedBudget] = useState("");
  const [selectedPlotSizes, setSelectedPlotSizes] = useState<string[]>([]);
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);

  // Sort & Pagination
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [currentPage, setCurrentPage] = useState(1);

  // Seen tracking & quick contact modal
  const seenIds = useStoredIds(SEEN_STORAGE_KEY);
  const [enquiryProject, setEnquiryProject] = useState<Project | null>(null);

  useEffect(() => {
    let mounted = true;

    async function loadProjects() {
      try {
        setLoading(true);
        const data = await getProjects();
        if (!mounted) return;
        const published = data.filter(
          (project) => project.is_published === true
        );
        setProjects(published.length > 0 ? published : [SAMPLE_PROJECT]);
      } catch (error) {
        console.error("ProjectsGrid: failed to load projects", error);
        if (mounted) {
          setProjects([SAMPLE_PROJECT]);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadProjects();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!enquiryProject) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setEnquiryProject(null);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [enquiryProject]);

  // Derived filter options from loaded projects
  const filterOptions = useMemo(() => {
    const propertyTypes = new Set<string>();
    const possessions = new Set<string>();
    const statuses = new Set<string>();
    const plotSizes = new Set<string>();
    const highlights = new Set<string>();
    const amenities = new Set<string>();

    for (const project of projects) {
      if (project.property_type?.trim()) {
        propertyTypes.add(project.property_type.trim());
      }
      if (project.possession?.trim()) {
        possessions.add(project.possession.trim());
      }
      if (project.status?.trim()) {
        statuses.add(project.status.trim());
      }
      if (project.plot_size?.trim()) {
        plotSizes.add(project.plot_size.trim());
      }
      for (const item of project.highlights || []) {
        if (item?.trim()) highlights.add(item.trim());
      }
      for (const item of project.amenities || []) {
        if (item?.trim()) amenities.add(item.trim());
      }
    }

    return {
      propertyTypes: Array.from(propertyTypes).sort(),
      possessions: Array.from(possessions).sort(),
      statuses: Array.from(statuses),
      plotSizes: Array.from(plotSizes),
      highlights: Array.from(highlights).sort(),
      amenities: Array.from(amenities).sort(),
    };
  }, [projects]);

  // Filtered and sorted projects
  const filteredProjects = useMemo(() => {
    const query = locationQuery.trim().toLowerCase();

    const filtered = projects.filter((project) => {
      if (query) {
        const haystack = [
          project.title,
          project.location,
          project.property_type,
          project.description,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      if (
        selectedPropertyType &&
        project.property_type?.trim() !== selectedPropertyType
      ) {
        return false;
      }

      if (hideAlreadySeen && seenIds.includes(project.id)) {
        return false;
      }

      if (
        selectedPossession &&
        project.possession?.trim() !== selectedPossession
      ) {
        return false;
      }

      if (selectedBudget) {
        const [minStr, maxStr] = selectedBudget.split("-");
        const minPrice = Number(minStr);
        const maxPrice = Number(maxStr);
        const numericPrice = parsePriceValue(project.price);

        if (
          numericPrice === null ||
          numericPrice < minPrice ||
          numericPrice > maxPrice
        ) {
          return false;
        }
      }

      if (
        selectedPlotSizes.length > 0 &&
        !selectedPlotSizes.includes(project.plot_size?.trim())
      ) {
        return false;
      }

      if (
        selectedStatuses.length > 0 &&
        !selectedStatuses.includes(project.status?.trim())
      ) {
        return false;
      }

      if (selectedHighlights.length > 0) {
        const projectHighlights = new Set(
          (project.highlights || []).map((item) => item.trim())
        );
        if (!selectedHighlights.every((item) => projectHighlights.has(item))) {
          return false;
        }
      }

      if (selectedAmenities.length > 0) {
        const projectAmenities = new Set(
          (project.amenities || []).map((item) => item.trim())
        );
        if (!selectedAmenities.every((item) => projectAmenities.has(item))) {
          return false;
        }
      }

      return true;
    });

    const sorted = [...filtered];

    sorted.sort((a, b) => {
      if (sortBy === "newest") {
        const timeA = a.created_at ? new Date(a.created_at).getTime() : a.id;
        const timeB = b.created_at ? new Date(b.created_at).getTime() : b.id;
        return timeB - timeA;
      }

      if (sortBy === "oldest") {
        const timeA = a.created_at ? new Date(a.created_at).getTime() : a.id;
        const timeB = b.created_at ? new Date(b.created_at).getTime() : b.id;
        return timeA - timeB;
      }

      if (sortBy === "price-low" || sortBy === "price-high") {
        const priceA = parsePriceValue(a.price);
        const priceB = parsePriceValue(b.price);

        if (priceA === null && priceB === null) return 0;
        if (priceA === null) return 1;
        if (priceB === null) return -1;

        return sortBy === "price-low" ? priceA - priceB : priceB - priceA;
      }

      return a.title.localeCompare(b.title);
    });

    return sorted;
  }, [
    projects,
    locationQuery,
    selectedPropertyType,
    hideAlreadySeen,
    seenIds,
    selectedPossession,
    selectedBudget,
    selectedPlotSizes,
    selectedStatuses,
    selectedHighlights,
    selectedAmenities,
    sortBy,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProjects.length / ITEMS_PER_PAGE)
  );
  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedProjects = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * ITEMS_PER_PAGE;
    return filteredProjects.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredProjects, safeCurrentPage]);

  const hasActiveFilters =
    locationQuery.trim() !== "" ||
    selectedHighlights.length > 0 ||
    selectedPropertyType !== "" ||
    hideAlreadySeen ||
    selectedPossession !== "" ||
    selectedBudget !== "" ||
    selectedPlotSizes.length > 0 ||
    selectedStatuses.length > 0 ||
    selectedAmenities.length > 0;

  function clearAllFilters() {
    setLocationQuery("");
    setSelectedHighlights([]);
    setSelectedPropertyType("");
    setHideAlreadySeen(false);
    setSelectedPossession("");
    setSelectedBudget("");
    setSelectedPlotSizes([]);
    setSelectedStatuses([]);
    setSelectedAmenities([]);
    setCurrentPage(1);
  }

  function handleShareWhatsApp(
    event: React.MouseEvent<HTMLButtonElement>,
    project: Project
  ) {
    event.preventDefault();
    event.stopPropagation();

    const origin =
      typeof window !== "undefined" &&
      !window.location.hostname.includes("localhost") &&
      window.location.hostname !== "127.0.0.1"
        ? window.location.origin
        : "https://www.thehrrealty.com";
    const projectUrl = `${origin}/projects/${project.slug}`;

    const details = [
      "*HR REALTY INTERNATIONAL*",
      "_Exclusive Real Estate Opportunity_",
      "",
      `*Project:* ${project.title}`,
      project.property_type ? `*Category:* ${project.property_type}` : null,
      project.location ? `*Location:* ${project.location}` : null,
      project.plot_size ? `*Plot Size:* ${project.plot_size}` : null,
      project.possession ? `*Possession:* ${project.possession}` : null,
      project.price ? `*Price:* ${project.price}` : null,
      project.status ? `*Status:* ${project.status}` : null,
      "",
      "View full project details & layout plan:",
      projectUrl,
      "",
      "For site visits & investment advisory, contact HR Realty International.",
    ]
      .filter((line) => line !== null)
      .join("\n");

    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(details)}`;
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  }

  function markProjectSeen(projectId: number) {
    if (seenIds.includes(projectId)) return;
    writeStoredIds(SEEN_STORAGE_KEY, [...seenIds, projectId]);
  }

  function handlePageChange(page: number) {
    setCurrentPage(page);
    const section = document.getElementById("projects");
    if (section) {
      section.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  const startCount =
    filteredProjects.length === 0
      ? 0
      : (safeCurrentPage - 1) * ITEMS_PER_PAGE + 1;
  const endCount = Math.min(
    safeCurrentPage * ITEMS_PER_PAGE,
    filteredProjects.length
  );

  return (
    <section id="projects" className="bg-[#f7f5ef] py-8 md:py-12">
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Mobile Filters Toggle */}
          <div className="lg:hidden mb-2">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen((prev) => !prev)}
              aria-expanded={mobileFiltersOpen}
              className="w-full bg-white border border-[#043927]/15 rounded-xl p-4 flex items-center justify-between shadow-sm text-[#043927]"
            >
              <span className="font-semibold">
                Filters
                {hasActiveFilters ? " (Active)" : ""}
              </span>
              <svg
                className={`w-5 h-5 text-[#b2965d] transform transition-transform ${
                  mobileFiltersOpen ? "rotate-180" : ""
                }`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>
          </div>

          {/* Left Filter Sidebar */}
          <aside
            className={`lg:w-1/4 ${
              mobileFiltersOpen ? "block" : "hidden lg:block"
            }`}
          >
            <div className="bg-white rounded-2xl border border-[#043927]/10 shadow-sm p-4 sm:p-6 lg:sticky lg:top-4 filter-sidebar">
              <div className="mb-6 flex items-center justify-between border-b border-gray-100 pb-4">
                <h3 className="text-xl font-bold text-[#043927]">
                  Applied Filters
                </h3>
                <button
                  type="button"
                  onClick={clearAllFilters}
                  disabled={!hasActiveFilters}
                  className="text-[#b2965d] hover:text-[#043927] text-sm font-semibold transition disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Clear All
                </button>
              </div>

              {/* Location / Search */}
              <div className="mb-6">
                <label
                  htmlFor="project-location-filter"
                  className="block text-sm font-semibold text-[#043927] mb-2"
                >
                  Location
                </label>
                <input
                  id="project-location-filter"
                  type="text"
                  placeholder="Search by location or project..."
                  value={locationQuery}
                  onChange={(e) => {
                    setLocationQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#C9A45C]/40 focus:border-[#C9A45C] outline-none text-sm text-gray-800"
                />
              </div>

              {/* Highlights / Nearby */}
              {filterOptions.highlights.length > 0 && (
                <div className="mb-6">
                  <label className="block text-sm font-semibold text-[#043927] mb-2">
                    Project Highlights
                  </label>
                  <div className="max-h-48 space-y-2 overflow-y-auto rounded-xl border border-gray-200 p-3">
                    {filterOptions.highlights.map((highlight) => {
                      const checked = selectedHighlights.includes(highlight);
                      return (
                        <label
                          key={highlight}
                          className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm transition ${
                            checked
                              ? "border-[#C9A45C] bg-[#C9A45C]/15 text-[#043927] font-medium"
                              : "border-gray-200 bg-white text-gray-700 hover:border-[#C9A45C] hover:bg-[#C9A45C]/10"
                          }`}
                        >
                          <span className="flex min-w-0 items-center">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => {
                                setSelectedHighlights((prev) =>
                                  toggleValue(prev, highlight)
                                );
                                setCurrentPage(1);
                              }}
                              className="mr-2 accent-[#043927] focus:ring-[#C9A45C]"
                            />
                            <span className="truncate">{highlight}</span>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Property Type */}
              <div className="mb-6">
                <label
                  htmlFor="project-type-filter"
                  className="block text-sm font-semibold text-[#043927] mb-2"
                >
                  Property Type
                </label>
                <select
                  id="project-type-filter"
                  value={selectedPropertyType}
                  onChange={(e) => {
                    setSelectedPropertyType(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#C9A45C]/40 focus:border-[#C9A45C] outline-none text-sm text-gray-800 bg-white"
                >
                  <option value="">All Types</option>
                  {filterOptions.propertyTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              {/* Hide already seen toggle */}
              <div className="mb-6 rounded-xl border p-3 transition-colors border-[#C9A45C]/40 bg-[#043927]/5 hover:bg-[#C9A45C]/10">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-[#043927]">
                    Hide already seen
                  </span>
                  <label className="relative inline-flex cursor-pointer items-center gap-2">
                    <span className="text-xs font-bold text-gray-500">
                      {hideAlreadySeen ? "ON" : "OFF"}
                    </span>
                    <input
                      type="checkbox"
                      checked={hideAlreadySeen}
                      onChange={(e) => {
                        setHideAlreadySeen(e.target.checked);
                        setCurrentPage(1);
                      }}
                      className="sr-only peer"
                    />
                    <div className="peer relative h-7 w-14 rounded-full bg-gray-300 transition-colors peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-[#C9A45C]/30 peer-checked:bg-[#043927] after:absolute after:left-[3px] after:top-[3px] after:h-5 after:w-5 after:rounded-full after:border after:border-[#043927]/20 after:bg-white after:shadow after:transition-all after:content-[''] peer-checked:after:translate-x-7" />
                  </label>
                </div>
              </div>

              {/* Possession */}
              <div className="mb-6">
                <label
                  htmlFor="project-possession-filter"
                  className="block text-sm font-semibold text-[#043927] mb-2"
                >
                  Possession
                </label>
                <select
                  id="project-possession-filter"
                  value={selectedPossession}
                  onChange={(e) => {
                    setSelectedPossession(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#C9A45C]/40 focus:border-[#C9A45C] outline-none text-sm text-gray-800 bg-white"
                >
                  <option value="">All</option>
                  {filterOptions.possessions.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              {/* Budget */}
              <div className="mb-6">
                <label
                  htmlFor="project-budget-filter"
                  className="block text-sm font-semibold text-[#043927] mb-2"
                >
                  Budget
                </label>
                <select
                  id="project-budget-filter"
                  value={selectedBudget}
                  onChange={(e) => {
                    setSelectedBudget(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#C9A45C]/40 focus:border-[#C9A45C] outline-none text-sm text-gray-800 bg-white"
                >
                  {BUDGET_OPTIONS.map((option) => (
                    <option key={option.value || "any"} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Plot Sizes */}
              {filterOptions.plotSizes.length > 0 && (
                <div className="mb-6">
                  <label className="block text-sm font-semibold text-[#043927] mb-2">
                    Plot Size
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {filterOptions.plotSizes.map((size) => {
                      const active = selectedPlotSizes.includes(size);
                      return (
                        <button
                          key={size}
                          type="button"
                          onClick={() => {
                            setSelectedPlotSizes((prev) =>
                              toggleValue(prev, size)
                            );
                            setCurrentPage(1);
                          }}
                          className={`p-2.5 rounded-xl border text-xs sm:text-sm font-medium transition-all min-h-[44px] truncate ${
                            active
                              ? "bg-[#043927] text-white border-[#043927]"
                              : "bg-white text-gray-700 border-gray-200 hover:border-[#C9A45C] active:bg-gray-50"
                          }`}
                          title={size}
                        >
                          {size}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Property Status */}
              {filterOptions.statuses.length > 0 && (
                <div className="mb-6">
                  <label className="block text-sm font-semibold text-[#043927] mb-3">
                    Property Status
                  </label>
                  <div className="space-y-2">
                    {filterOptions.statuses.map((status) => {
                      const checked = selectedStatuses.includes(status);
                      return (
                        <label
                          key={status}
                          className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm transition ${
                            checked
                              ? "border-[#C9A45C] bg-[#C9A45C]/15 text-[#043927] font-medium"
                              : "border-gray-200 bg-white text-gray-700 hover:border-[#C9A45C] hover:bg-[#C9A45C]/10"
                          }`}
                        >
                          <span className="flex min-w-0 items-center">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => {
                                setSelectedStatuses((prev) =>
                                  toggleValue(prev, status)
                                );
                                setCurrentPage(1);
                              }}
                              className="mr-2 accent-[#043927] focus:ring-[#C9A45C]"
                            />
                            <span className="truncate">{status}</span>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Amenities */}
              {filterOptions.amenities.length > 0 && (
                <div className="mb-2">
                  <label className="block text-sm font-semibold text-[#043927] mb-3">
                    Amenities
                  </label>
                  <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
                    {filterOptions.amenities.map((amenity) => {
                      const checked = selectedAmenities.includes(amenity);
                      return (
                        <label
                          key={amenity}
                          className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm transition ${
                            checked
                              ? "border-[#C9A45C] bg-[#C9A45C]/15 text-[#043927] font-medium"
                              : "border-gray-200 bg-white text-gray-700 hover:border-[#C9A45C] hover:bg-[#C9A45C]/10"
                          }`}
                        >
                          <span className="flex min-w-0 items-center">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => {
                                setSelectedAmenities((prev) =>
                                  toggleValue(prev, amenity)
                                );
                                setCurrentPage(1);
                              }}
                              className="mr-2 accent-[#043927] focus:ring-[#C9A45C]"
                            />
                            <span className="truncate">{amenity}</span>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </aside>

          {/* Right Main Content */}
          <div className="lg:w-3/4">
            {/* Sort & Result Counter Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 bg-white p-4 rounded-2xl border border-[#043927]/10 shadow-sm gap-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-4 gap-2 sm:gap-0">
                <label
                  htmlFor="project-sort-select"
                  className="text-sm text-[#043927] font-semibold"
                >
                  Sort by:
                </label>
                <select
                  id="project-sort-select"
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value as SortOption);
                    setCurrentPage(1);
                  }}
                  className="p-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#C9A45C]/40 focus:border-[#C9A45C] outline-none text-sm text-gray-800 bg-white"
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="title">Name: A to Z</option>
                </select>
              </div>
              <div className="text-sm font-medium text-gray-500">
                {loading
                  ? "Loading projects..."
                  : `Showing ${startCount}-${endCount} of ${filteredProjects.length}`}
              </div>
            </div>

            {/* Loading State */}
            {loading ? (
              <div className="properties-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-4 md:gap-6">
                {[1, 2, 3, 4, 5, 6].map((item) => (
                  <div
                    key={item}
                    className="bg-white rounded-2xl border border-[#043927]/10 shadow-sm overflow-hidden"
                  >
                    <div className="aspect-[4/3] animate-pulse bg-gray-200" />
                    <div className="p-4 space-y-3">
                      <div className="h-5 w-3/4 animate-pulse rounded bg-gray-200" />
                      <div className="h-4 w-1/2 animate-pulse rounded bg-gray-200" />
                      <div className="h-16 w-full animate-pulse rounded bg-gray-100" />
                      <div className="flex gap-2 pt-2">
                        <div className="h-9 flex-1 animate-pulse rounded-xl bg-gray-200" />
                        <div className="h-9 flex-1 animate-pulse rounded-xl bg-gray-200" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : paginatedProjects.length === 0 ? (
              /* Empty State */
              <div className="bg-white rounded-2xl border border-[#043927]/10 shadow-sm px-6 py-16 text-center">
                <h3 className="text-2xl font-bold text-[#043927]">
                  No Projects Found
                </h3>
                <p className="mt-3 text-gray-500">
                  {hasActiveFilters
                    ? "Try clearing or adjusting your applied filters to see more projects."
                    : "New projects will appear here soon."}
                </p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="mt-6 rounded-xl bg-[#043927] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#C9A45C] hover:text-[#111111]"
                  >
                    Clear All Filters
                  </button>
                )}
              </div>
            ) : (
              <>
                {/* Projects Grid */}
                <div className="properties-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-4 md:gap-6">
                  {paginatedProjects.map((project) => {
                    const isSoldOut =
                      project.status?.toLowerCase() === "sold out";
                    const primaryImage =
                      project.images && project.images.length > 0
                        ? getImageUrl(project.images[0].image_url)
                        : null;
                    const primaryAlt =
                      project.images?.[0]?.alt_text || project.title;

                    const tagItems =
                      project.highlights?.length > 0
                        ? project.highlights
                        : project.amenities || [];
                    const visibleTags = tagItems.slice(0, 2);
                    const remainingCount = Math.max(
                      0,
                      tagItems.length - visibleTags.length
                    );

                    return (
                      <article
                        key={project.id}
                        className="property-card bg-white rounded-2xl border border-[#043927]/10 shadow-sm overflow-hidden hover:-translate-y-1 hover:shadow-xl hover:border-[#C9A45C]/60 transition-all duration-300 group flex flex-col"
                      >
                        {/* Media */}
                        <div className="property-card-media relative aspect-[4/3] overflow-hidden bg-gray-100">
                          <Link
                            href={`/projects/${project.slug}`}
                            onClick={() => markProjectSeen(project.id)}
                            className="relative block h-full w-full"
                          >
                            {primaryImage ? (
                              <Image
                                src={primaryImage}
                                alt={primaryAlt}
                                fill
                                sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                                className="object-cover transition duration-500 group-hover:scale-105"
                                unoptimized
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-sm text-gray-400">
                                No Image Available
                              </div>
                            )}
                          </Link>

                          {/* Status Badge */}
                          {project.status && (
                            <div
                              className={`absolute top-2.5 right-2.5 sm:top-3 sm:right-3 px-3 py-1 rounded-full text-xs font-semibold shadow-sm ${
                                isSoldOut
                                  ? "bg-gray-900/90 text-white"
                                  : "bg-[#043927]/95 text-[#C9A45C] border border-[#C9A45C]/40"
                              }`}
                            >
                              {project.status}
                            </div>
                          )}

                          {/* WhatsApp Share Button */}
                          <button
                            type="button"
                            onClick={(e) => handleShareWhatsApp(e, project)}
                            aria-label={`Share ${project.title} on WhatsApp`}
                            title="Share on WhatsApp"
                            className="absolute bottom-2.5 right-2.5 sm:bottom-3 sm:right-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-[#25D366] shadow-md transition-all hover:scale-105 hover:bg-[#25D366] hover:text-white"
                          >
                            <FaWhatsapp className="h-5 w-5" />
                          </button>
                        </div>

                        {/* Body */}
                        <div className="property-card-body p-4 flex flex-1 flex-col">
                          <Link
                            href={`/projects/${project.slug}`}
                            onClick={() => markProjectSeen(project.id)}
                          >
                            <h3 className="property-card-title text-base sm:text-lg font-bold text-[#043927] mb-2 line-clamp-2 group-hover:text-[#b2965d] transition-colors">
                              {project.title}
                            </h3>
                          </Link>

                          <p className="property-card-location text-gray-600 text-xs sm:text-sm mb-3 flex items-start gap-1.5 line-clamp-2">
                            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#b2965d]" />
                            <span>{project.location}</span>
                          </p>

                          <div className="property-card-metrics flex items-center justify-between mb-3 text-xs sm:text-sm text-gray-600 gap-2 flex-wrap">
                            {project.plot_size && (
                              <span className="flex items-center gap-1.5">
                                <Ruler className="h-3.5 w-3.5 text-[#b2965d]" />
                                {project.plot_size}
                              </span>
                            )}
                            {project.possession && (
                              <span className="flex items-center gap-1.5">
                                <CalendarDays className="h-3.5 w-3.5 text-[#b2965d]" />
                                {project.possession}
                              </span>
                            )}
                          </div>

                          {/* Badges */}
                          <div className="property-card-badges mb-3">
                            <div className="flex flex-wrap gap-1.5 text-[11px]">
                              {project.property_type && (
                                <span className="rounded-full px-2.5 py-1 font-semibold bg-[#043927]/8 text-[#043927]">
                                  {project.property_type}
                                </span>
                              )}
                              {project.images && project.images.length > 1 && (
                                <span className="rounded-full px-2.5 py-1 font-semibold bg-[#C9A45C]/15 text-[#7a5d22]">
                                  {project.images.length} Photos
                                </span>
                              )}
                              <Link
                                href={`/projects/${project.slug}#layout-plan`}
                                onClick={() => markProjectSeen(project.id)}
                                className="rounded-full border border-[#043927]/15 bg-[#f7f5ef] px-2.5 py-1 font-semibold text-[#043927] transition hover:bg-[#043927] hover:text-white"
                              >
                                Layout Plan
                              </Link>
                            </div>
                          </div>

                          {/* Highlights */}
                          {visibleTags.length > 0 && (
                            <div className="property-card-highlights mb-3">
                              <div className="flex flex-wrap gap-1 items-center">
                                {visibleTags.map((tag, index) => (
                                  <span
                                    key={`${project.id}-tag-${index}`}
                                    className="text-xs bg-[#f7f5ef] text-gray-700 px-2 py-1 rounded truncate max-w-[140px]"
                                    title={tag}
                                  >
                                    {tag}
                                  </span>
                                ))}
                                {remainingCount > 0 && (
                                  <span className="text-xs font-medium text-[#b2965d]">
                                    +{remainingCount}
                                  </span>
                                )}
                              </div>
                            </div>
                          )}

                          {/* Key-Value Details */}
                          <div className="property-card-details mb-3 grid grid-cols-1 gap-1 text-xs text-gray-600">
                            {project.property_type && (
                              <div className="flex justify-between gap-2 rounded-lg bg-[#fafaf8] border border-gray-100 px-2.5 py-1.5">
                                <span>Category</span>
                                <span className="font-semibold text-[#043927] truncate">
                                  {project.property_type}
                                </span>
                              </div>
                            )}
                            {project.possession && (
                              <div className="flex justify-between gap-2 rounded-lg bg-[#fafaf8] border border-gray-100 px-2.5 py-1.5">
                                <span>Possession</span>
                                <span className="font-semibold text-[#043927] truncate">
                                  {project.possession}
                                </span>
                              </div>
                            )}
                            {project.plot_size && (
                              <div className="flex justify-between gap-2 rounded-lg bg-[#fafaf8] border border-gray-100 px-2.5 py-1.5">
                                <span>Area</span>
                                <span className="font-semibold text-[#043927] truncate">
                                  {project.plot_size}
                                </span>
                              </div>
                            )}
                          </div>

                          {/* Footer */}
                          <div className="property-card-footer mt-auto pt-3 border-t border-gray-100 space-y-3">
                            <div className="flex items-center justify-between gap-3">
                              <div>
                                <span className="text-lg sm:text-xl font-bold text-[#043927]">
                                  {project.price || "Price on Request"}
                                </span>
                                <p className="text-xs font-medium text-[#b2965d]">
                                  {project.status || "Available"}
                                </p>
                              </div>
                              <div className="text-right">
                                <p className="text-xs font-semibold text-gray-500">
                                  Project #{project.id}
                                </p>
                              </div>
                            </div>

                            <div className="flex gap-2 w-full">
                              <Link
                                href={`/projects/${project.slug}`}
                                onClick={() => markProjectSeen(project.id)}
                                className="flex-1 bg-[#043927] hover:bg-[#032d20] text-white px-2 sm:px-3 py-2.5 rounded-xl text-xs sm:text-sm transition-all duration-200 font-semibold text-center"
                              >
                                View Details
                              </Link>
                              <button
                                type="button"
                                onClick={() => {
                                  markProjectSeen(project.id);
                                  setEnquiryProject(project);
                                }}
                                className="flex-1 border border-[#C9A45C] text-[#043927] hover:bg-[#C9A45C] hover:text-[#111111] px-2 sm:px-3 py-2.5 rounded-xl text-xs sm:text-sm transition-all duration-200 relative font-semibold text-center"
                              >
                                Contact
                                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-[#C9A45C] rounded-full border-2 border-white" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>

                {/* Pagination */}
                <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    disabled={safeCurrentPage === 1}
                    onClick={() => handlePageChange(safeCurrentPage - 1)}
                    className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-[#043927] transition hover:border-[#C9A45C] hover:text-[#b2965d] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Previous
                  </button>

                  {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
                    (page) => (
                      <button
                        key={page}
                        type="button"
                        onClick={() => handlePageChange(page)}
                        className={`rounded-xl border px-4 py-2 text-sm font-semibold transition ${
                          page === safeCurrentPage
                            ? "border-[#043927] bg-[#043927] text-white"
                            : "border-gray-200 bg-white text-[#043927] hover:border-[#C9A45C] hover:text-[#b2965d]"
                        }`}
                      >
                        {page}
                      </button>
                    )
                  )}

                  <button
                    type="button"
                    disabled={safeCurrentPage === totalPages}
                    onClick={() => handlePageChange(safeCurrentPage + 1)}
                    className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-[#043927] transition hover:border-[#C9A45C] hover:text-[#b2965d] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Quick Enquiry Modal */}
      {enquiryProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="quick-enquiry-title"
          className="fixed inset-0 z-[1200] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => setEnquiryProject(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-[#043927] p-6 shadow-2xl md:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#b2965d]">
                  Project Enquiry
                </p>
                <h3
                  id="quick-enquiry-title"
                  className="mt-1 text-2xl font-semibold text-white"
                >
                  {enquiryProject.title}
                </h3>
                <p className="mt-1 text-sm text-white/75">
                  {enquiryProject.location}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEnquiryProject(null)}
                aria-label="Close enquiry modal"
                className="rounded-full bg-white/10 p-2 text-white transition hover:bg-white/20"
              >
                <X size={20} />
              </button>
            </div>

            <ProjectEnquiryForm
              projectId={enquiryProject.id}
              projectTitle={enquiryProject.title}
            />
          </div>
        </div>
      )}
    </section>
  );
}
