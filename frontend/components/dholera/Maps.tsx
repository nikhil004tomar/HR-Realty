"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Download,
  Eye,
  Layers,
  MapPinned,
  Maximize2,
  RefreshCw,
  Search,
  X,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Compass,
  FileText,
  ExternalLink,
} from "lucide-react";
import { useEffect, useState, useMemo, useCallback } from "react";
import {
  getMapImageUrl,
  getMaps,
  SiteMap,
  MapCategory,
  DEFAULT_MAPS,
  isPdfFile,
} from "@/lib/maps";

const CATEGORIES: { label: string; value: MapCategory; countKey?: string }[] = [
  { label: "All Maps", value: "all" },
  { label: "TP Maps (Schemes 1-6)", value: "tp" },
  { label: "Sub-TP Maps (Sub-Schemes)", value: "sub_tp" },
  { label: "Master & Regional Plans", value: "master" },
];

export default function MapsPage() {
  const [maps, setMaps] = useState<SiteMap[]>(DEFAULT_MAPS);
  const [selectedCategory, setSelectedCategory] = useState<MapCategory>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  // Modal inspection states
  const [activeModalMap, setActiveModalMap] = useState<SiteMap | null>(null);
  const [zoomLevel, setZoomLevel] = useState(1);

  // ==========================================================
  // LOAD MAPS FROM BACKEND OR CURATED FALLBACK
  // ==========================================================

  const loadMapsData = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getMaps(
        selectedCategory === "all" ? undefined : selectedCategory
      );
      if (Array.isArray(data) && data.length > 0) {
        setMaps(data);
      } else {
        setMaps(
          selectedCategory === "all"
            ? DEFAULT_MAPS
            : DEFAULT_MAPS.filter((m) => m.category === selectedCategory)
        );
      }
    } catch (error) {
      console.error("Failed to load maps:", error);
      setMaps(
        selectedCategory === "all"
          ? DEFAULT_MAPS
          : DEFAULT_MAPS.filter((m) => m.category === selectedCategory)
      );
    } finally {
      setLoading(false);
    }
  }, [selectedCategory]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadMapsData();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadMapsData]);

  // Filtered maps
  const filteredMaps = useMemo(() => {
    return maps.filter((map) => {
      const matchesCategory =
        selectedCategory === "all" || map.category === selectedCategory;

      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        map.title.toLowerCase().includes(q) ||
        (map.description && map.description.toLowerCase().includes(q));

      return matchesCategory && matchesSearch;
    });
  }, [maps, selectedCategory, searchQuery]);

  // Statistics
  const tpCount = useMemo(
    () => maps.filter((m) => m.category === "tp").length,
    [maps]
  );
  const subTpCount = useMemo(
    () => maps.filter((m) => m.category === "sub_tp").length,
    [maps]
  );
  const masterCount = useMemo(
    () => maps.filter((m) => m.category === "master").length,
    [maps]
  );

  // Modal navigation
  const currentModalIndex = activeModalMap
    ? filteredMaps.findIndex((m) => m.id === activeModalMap.id)
    : -1;

  const navigateModal = useCallback(
    (direction: number) => {
      if (currentModalIndex < 0 || filteredMaps.length === 0) return;
      const nextIndex =
        (currentModalIndex + direction + filteredMaps.length) %
        filteredMaps.length;
      setActiveModalMap(filteredMaps[nextIndex]);
      setZoomLevel(1);
    },
    [currentModalIndex, filteredMaps]
  );

  useEffect(() => {
    if (!activeModalMap) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setActiveModalMap(null);
        setZoomLevel(1);
      } else if (e.key === "ArrowLeft") {
        navigateModal(-1);
      } else if (e.key === "ArrowRight") {
        navigateModal(1);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeModalMap, navigateModal]);

  return (
    <main className="min-h-screen bg-white">
      {/* ================================================== */}
      {/* HERO SECTION */}
      {/* ================================================== */}
      <section className="relative overflow-hidden bg-[#043927] py-24 md:py-32">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(201,164,92,0.18),transparent_35%)]" />
        <div className="absolute -right-32 -top-32 h-80 w-80 rounded-full border border-[#C9A45C]/20" />
        <div className="absolute -left-40 bottom-0 h-96 w-96 rounded-full border border-white/5" />

        <div className="relative mx-auto max-w-7xl px-5 text-center sm:px-8 lg:px-12">
          <div className="mb-5 flex items-center justify-center gap-3">
            <span className="h-px w-10 bg-[#C9A45C]" />
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C9A45C]">
              Dholera SIR Master Planning
            </span>
            <span className="h-px w-10 bg-[#C9A45C]" />
          </div>

          <h1 className="text-4xl font-bold leading-tight text-white sm:text-5xl md:text-6xl">
            Town Planning &{" "}
            <span className="text-[#C9A45C]">Sub-TP Maps</span>
          </h1>

          <p className="mx-auto mt-6 max-w-3xl text-sm leading-7 text-white/70 sm:text-base md:text-lg">
            Explore official Town Planning (TP 1 to TP 6) schemes, detailed
            Sub-TP layouts, Activation Area plans, and regional connectivity maps
            of Dholera Special Investment Region.
          </p>

          <div className="mx-auto mt-8 h-1 w-16 rounded-full bg-[#C9A45C]" />
        </div>
      </section>

      {/* ================================================== */}
      {/* STATS OVERVIEW CARDS */}
      {/* ================================================== */}
      <section className="border-b border-gray-100 bg-[#fbfbf8] py-8">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {[
              {
                label: "Total Maps Available",
                count: maps.length,
                desc: "High-Resolution Plans",
                icon: Layers,
              },
              {
                label: "Town Planning (TP)",
                count: tpCount,
                desc: "Schemes 1 to 6",
                icon: MapPinned,
              },
              {
                label: "Sub-TP Schemes",
                count: subTpCount,
                desc: "Sectoral & Phase Layouts",
                icon: Compass,
              },
              {
                label: "Master Plans",
                count: masterCount,
                desc: "Regional & 22 Villages",
                icon: Maximize2,
              },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="rounded-xl border border-gray-200 bg-white p-5 shadow-xs transition hover:border-[#C9A45C]/50"
                >
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                      {stat.label}
                    </span>
                    <Icon size={18} className="text-[#C9A45C]" />
                  </div>
                  <p className="text-2xl font-bold text-[#043927] md:text-3xl">
                    {stat.count}
                  </p>
                  <p className="mt-1 text-xs text-gray-400">{stat.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================================================== */}
      {/* MAIN MAP EXPLORATION SECTION */}
      {/* ================================================== */}
      <section className="bg-white py-16 md:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          {/* HEADER & SEARCH BAR */}
          <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <div className="mb-2 flex items-center gap-3">
                <span className="h-px w-8 bg-[#C9A45C]" />
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#043927]">
                  Verified GIS & Zoning Maps
                </span>
              </div>
              <h2 className="text-3xl font-bold text-[#111] md:text-4xl">
                Explore Scheme Plans
              </h2>
              <p className="mt-2 text-sm text-gray-500">
                Filter by Town Planning Schemes, Sub-TP micro layouts, or
                regional connectivity plans.
              </p>
            </div>

            {/* Search Input */}
            <div className="relative w-full sm:w-72">
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                placeholder="Search TP 1, TP 2A, Solar..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-lg border border-gray-200 bg-[#fafaf7] py-2.5 pl-10 pr-9 text-xs outline-none transition focus:border-[#C9A45C] focus:bg-white"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>

          {/* CATEGORY TABS (TP Maps, Sub-TP Maps, Master Maps) */}
          <div className="mb-10 flex gap-2 overflow-x-auto border-b border-gray-200 pb-4">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.value}
                onClick={() => setSelectedCategory(cat.value)}
                className={`shrink-0 rounded-lg px-5 py-3 text-xs font-semibold uppercase tracking-wider transition-all duration-200 ${selectedCategory === cat.value
                    ? "bg-[#043927] text-white shadow-sm"
                    : "bg-[#f5f5f0] text-gray-600 hover:bg-[#e8eee9] hover:text-[#043927]"
                  }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* LOADING STATE */}
          {loading && (
            <div className="flex items-center justify-center py-20">
              <RefreshCw className="h-8 w-8 animate-spin text-[#043927]" />
              <span className="ml-3 text-sm text-gray-500">Loading maps...</span>
            </div>
          )}

          {/* MAPS GRID */}
          {!loading && (
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {filteredMaps.map((map) => {
                const imageUrl = getMapImageUrl(map.image);
                const isTp = map.category === "tp";
                const isSubTp = map.category === "sub_tp";

                return (
                  <article
                    key={map.id}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-[#C9A45C] hover:shadow-xl"
                  >
                    {/* Map Image Thumbnail */}
                    <div
                      onClick={() => {
                        setActiveModalMap(map);
                        setZoomLevel(1);
                      }}
                      className="relative aspect-[16/10] cursor-pointer overflow-hidden bg-gray-900"
                    >
                      {isPdfFile(map.image) ? (
                        <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-gradient-to-br from-[#043927] to-[#022116] p-6">
                          <div className="pointer-events-none absolute inset-0 opacity-15 bg-[radial-gradient(#C9A45C_1.5px,transparent_1.5px)] [background-size:16px_16px]" />
                          <div className="relative flex items-center justify-between">
                            <span className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-2.5 py-1 text-[11px] font-bold text-white shadow">
                              <FileText size={13} />
                              PDF Document
                            </span>
                            <span className="rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-semibold text-white/80 backdrop-blur">
                              Town Planning Plan
                            </span>
                          </div>

                          <div className="relative my-auto flex flex-col items-center justify-center text-center">
                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#C9A45C]/20 text-[#C9A45C] ring-1 ring-[#C9A45C]/40">
                              <FileText size={24} />
                            </div>
                            <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-[#C9A45C]">
                              Official PDF Map
                            </p>
                          </div>

                          <div className="relative">
                            <p className="line-clamp-1 text-xs font-medium text-white/80">
                              Click to view & inspect PDF
                            </p>
                          </div>
                        </div>
                      ) : (
                        <Image
                          src={imageUrl}
                          alt={map.title}
                          fill
                          unoptimized
                          className="object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      )}

                      <div className="absolute inset-0 bg-black/20 opacity-0 transition-opacity group-hover:opacity-100" />

                      {/* Category Badge */}
                      <div className="absolute left-4 top-4 z-10 flex items-center gap-2">
                        <span
                          className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider shadow-md ${isTp
                              ? "bg-[#C9A45C] text-[#043927]"
                              : isSubTp
                                ? "bg-[#043927] text-[#C9A45C] border border-[#C9A45C]/40"
                                : "bg-white text-gray-800"
                            }`}
                        >
                          {isTp
                            ? "TP Scheme Map"
                            : isSubTp
                              ? "Sub-TP Scheme Map"
                              : "Master Plan"}
                        </span>
                      </div>

                      {/* Click to inspect overlay pill */}
                      <div className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1 text-[10px] font-medium text-white backdrop-blur-sm">
                        <Eye size={12} />
                        <span>{isPdfFile(map.image) ? "Click to View PDF" : "Click to Inspect"}</span>
                      </div>
                    </div>

                    {/* Content Details */}
                    <div className="flex flex-1 flex-col p-6">
                      <h3 className="text-lg font-bold text-gray-900 group-hover:text-[#043927]">
                        {map.title}
                      </h3>

                      {map.description && (
                        <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-gray-600">
                          {map.description}
                        </p>
                      )}

                      {/* Action Links */}
                      <div className="mt-auto flex items-center justify-between border-t border-gray-100 pt-5">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveModalMap(map);
                            setZoomLevel(1);
                          }}
                          className="inline-flex items-center gap-2 text-xs font-semibold text-[#043927] transition hover:text-[#C9A45C]"
                        >
                          <Maximize2 size={14} /> Full Map View
                        </button>

                        <a
                          href={imageUrl}
                          download
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 transition hover:border-[#043927] hover:bg-[#043927] hover:text-white"
                        >
                          <Download size={13} /> Download
                        </a>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* EMPTY SEARCH STATE */}
          {!loading && filteredMaps.length === 0 && (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-[#fafaf7] py-20 text-center">
              <MapPinned size={40} className="mx-auto mb-3 text-gray-300" />
              <p className="text-base font-semibold text-gray-700">
                No maps found matching your query
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Try selecting &ldquo;All Maps&rdquo; or resetting your search filter.
              </p>
              <button
                onClick={() => {
                  setSelectedCategory("all");
                  setSearchQuery("");
                }}
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#043927] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#0b5139]"
              >
                Reset Filters
              </button>
            </div>
          )}
        </div>
      </section>

      {/* ================================================== */}
      {/* INTERACTIVE FULLSCREEN MAP INSPECTION MODAL */}
      {/* ================================================== */}
      {activeModalMap && (
        <div
          className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/95 p-4 md:p-8"
          onClick={() => {
            setActiveModalMap(null);
            setZoomLevel(1);
          }}
        >
          {/* Top Control Bar */}
          <div
            className="absolute left-6 right-6 top-6 z-30 flex items-center justify-between text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <span className="rounded-full bg-[#C9A45C] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#043927]">
                {activeModalMap.category === "tp"
                  ? "TP Scheme Map"
                  : activeModalMap.category === "sub_tp"
                    ? "Sub-TP Scheme Map"
                    : "Master Plan"}
              </span>
              <h3 className="mt-1.5 text-base font-bold md:text-xl">
                {activeModalMap.title}
              </h3>
            </div>

            <div className="flex items-center gap-3">
              {/* Zoom Controls (Images only) */}
              {!isPdfFile(activeModalMap.image) && (
                <div className="hidden items-center gap-1 rounded-lg border border-white/20 bg-black/50 p-1 sm:flex">
                  <button
                    onClick={() => setZoomLevel((z) => Math.min(z + 0.3, 3))}
                    className="rounded p-2 text-white hover:bg-white/20"
                    title="Zoom In"
                  >
                    <ZoomIn size={16} />
                  </button>
                  <button
                    onClick={() => setZoomLevel((z) => Math.max(z - 0.3, 1))}
                    className="rounded p-2 text-white hover:bg-white/20"
                    title="Zoom Out"
                  >
                    <ZoomOut size={16} />
                  </button>
                  <button
                    onClick={() => setZoomLevel(1)}
                    className="rounded p-2 text-white hover:bg-white/20"
                    title="Reset Zoom"
                  >
                    <RotateCcw size={16} />
                  </button>
                </div>
              )}

              {/* Open in Tab for PDF */}
              {isPdfFile(activeModalMap.image) && (
                <a
                  href={getMapImageUrl(activeModalMap.image)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden items-center gap-1.5 rounded-lg border border-white/30 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur transition hover:bg-white/20 sm:inline-flex"
                >
                  <ExternalLink size={13} /> Open in New Tab
                </a>
              )}

              {/* Download */}
              <a
                href={getMapImageUrl(activeModalMap.image)}
                download
                target="_blank"
                rel="noopener noreferrer"
                className="hidden items-center gap-2 rounded-lg border border-[#C9A45C] bg-[#C9A45C] px-4 py-2 text-xs font-semibold text-[#043927] hover:bg-transparent hover:text-white sm:inline-flex"
              >
                <Download size={14} /> Download Map
              </a>

              {/* Close */}
              <button
                onClick={() => {
                  setActiveModalMap(null);
                  setZoomLevel(1);
                }}
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/30 text-white transition hover:bg-[#C9A45C] hover:text-[#043927]"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Interactive Zoomable Map Canvas or Interactive PDF Embed */}
          <div
            className="relative flex h-[72vh] w-full max-w-6xl items-center justify-center overflow-hidden rounded-2xl bg-black/40"
            onClick={(e) => e.stopPropagation()}
          >
            {isPdfFile(activeModalMap.image) ? (
              <div className="relative h-full w-full overflow-hidden rounded-xl bg-white shadow-2xl">
                <iframe
                  src={`${getMapImageUrl(activeModalMap.image)}#toolbar=1`}
                  className="h-full w-full border-0"
                  title={activeModalMap.title}
                />
              </div>
            ) : (
              <div className="relative flex h-full w-full items-center justify-center overflow-auto">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={getMapImageUrl(activeModalMap.image)}
                  alt={activeModalMap.title}
                  style={{ transform: `scale(${zoomLevel})` }}
                  className="max-h-full max-w-full object-contain transition-transform duration-200"
                />
              </div>
            )}
          </div>

          {/* Bottom Bar: Description & Navigation */}
          <div
            className="absolute bottom-6 left-6 right-6 z-30 flex flex-col justify-between gap-4 border-t border-white/10 pt-4 text-white sm:flex-row sm:items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="max-w-2xl text-xs text-white/75">
              {activeModalMap.description}
            </p>

            <div className="flex items-center gap-3">
              <button
                onClick={() => navigateModal(-1)}
                className="rounded-lg border border-white/30 px-3.5 py-1.5 text-xs text-white hover:bg-[#C9A45C] hover:text-[#043927]"
              >
                ← Previous
              </button>
              <span className="text-xs text-white/50">
                {currentModalIndex + 1} / {filteredMaps.length}
              </span>
              <button
                onClick={() => navigateModal(1)}
                className="rounded-lg border border-white/30 px-3.5 py-1.5 text-xs text-white hover:bg-[#C9A45C] hover:text-[#043927]"
              >
                Next →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================== */}
      {/* CTA SECTION */}
      {/* ================================================== */}
      <section className="bg-[#043927] py-20 text-white">
        <div className="mx-auto max-w-5xl px-5 text-center sm:px-8">
          <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#C9A45C]">
            Investment Assistance
          </span>
          <h2 className="mt-3 text-3xl font-bold md:text-5xl">
            Looking for Plots in a Specific TP Scheme?
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-white/70">
            Our team provides complete site surveys, Town Planning verification,
            zone classifications, and legally clear title documents across TP 1,
            TP 2, and all Sub-TP sectors.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              href="/#contact"
              className="inline-flex items-center gap-2 rounded-lg border border-[#C9A45C] bg-[#C9A45C] px-8 py-4 text-xs font-semibold uppercase tracking-wider text-[#043927] transition hover:bg-transparent hover:text-white"
            >
              Enquire About TP Plots
              <ArrowRight size={16} />
            </Link>
            <Link
              href="/bulk-land"
              className="inline-flex items-center gap-2 rounded-lg border border-white/40 px-8 py-4 text-xs font-semibold uppercase tracking-wider text-white transition hover:border-[#C9A45C] hover:text-[#C9A45C]"
            >
              Explore Bulk Land Parcels
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
