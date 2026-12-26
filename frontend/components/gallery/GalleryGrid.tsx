"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import {
  ArrowUpRight,
  Film,
  Images,
  LayoutGrid,
  Loader2,
  Play,
  RefreshCw,
  Rows3,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import {
  getPublicGallery,
  getGalleryMediaUrl,
  getGalleryCardThumbnail,
  parseGalleryVideoSource,
  FALLBACK_GALLERY_ITEMS,
  DISPLAY_CATEGORIES,
  CATEGORY_MAP,
  BACKEND_TO_DISPLAY_CATEGORY,
  DisplayCategory,
  GalleryItem,
} from "@/lib/gallery";
import GalleryModal from "./GalleryModal";

type MediaTypeFilter = "all" | "image" | "video";
type ViewMode = "mosaic" | "grid";

export default function GalleryGrid() {
  const [items, setItems] = useState<GalleryItem[]>(FALLBACK_GALLERY_ITEMS);
  const [activeCategory, setActiveCategory] = useState<DisplayCategory>("All");
  const [mediaFilter, setMediaFilter] = useState<MediaTypeFilter>("all");
  const [viewMode, setViewMode] = useState<ViewMode>("mosaic");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedItem, setSelectedItem] = useState<GalleryItem | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;

    async function fetchGallery() {
      try {
        const backendCategory = CATEGORY_MAP[activeCategory];
        const data = await getPublicGallery(
          backendCategory === "all" ? undefined : backendCategory
        );
        if (!active) return;

        if (data && data.length > 0) {
          setItems(data);
        } else if (backendCategory === "all") {
          setItems(FALLBACK_GALLERY_ITEMS);
        } else {
          setItems(
            FALLBACK_GALLERY_ITEMS.filter(
              (item) => item.category === backendCategory
            )
          );
        }
      } catch (err) {
        if (!active) return;
        console.warn("Using curated fallback gallery due to:", err);
        const backendCategory = CATEGORY_MAP[activeCategory];
        if (backendCategory === "all") {
          setItems(FALLBACK_GALLERY_ITEMS);
        } else {
          setItems(
            FALLBACK_GALLERY_ITEMS.filter(
              (item) => item.category === backendCategory
            )
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchGallery();

    return () => {
      active = false;
    };
  }, [activeCategory]);

  const filteredItems = useMemo(() => {
    const backendCategory = CATEGORY_MAP[activeCategory];
    const q = searchQuery.toLowerCase().trim();

    return items.filter((item) => {
      const matchesCategory =
        backendCategory === "all" ||
        item.category === backendCategory ||
        (backendCategory === "videos" && item.media_type === "video");
      const matchesMedia =
        mediaFilter === "all" || item.media_type === mediaFilter;
      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        (item.description && item.description.toLowerCase().includes(q)) ||
        (item.alt_text && item.alt_text.toLowerCase().includes(q));

      return matchesCategory && matchesMedia && matchesSearch;
    });
  }, [items, activeCategory, mediaFilter, searchQuery]);

  const selectedIndex = selectedItem
    ? filteredItems.findIndex((item) => item.id === selectedItem.id)
    : -1;

  const navigatePreview = useCallback(
    (direction: number) => {
      if (selectedIndex < 0 || filteredItems.length === 0) return;

      const nextIndex =
        (selectedIndex + direction + filteredItems.length) %
        filteredItems.length;

      setSelectedItem(filteredItems[nextIndex]);
    },
    [selectedIndex, filteredItems]
  );

  return (
    <section
      id="gallery-section"
      className="bg-white px-6 py-20 md:px-12 lg:px-20"
    >
      <div className="mx-auto max-w-7xl">
        {/* HEADER & CONTROLS */}
        <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <div className="mb-3 flex items-center gap-3">
              <span className="h-px w-8 bg-[#C9A45C]" />
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#a17d37]">
                Curated Collection
              </p>
            </div>
            <h2 className="text-4xl font-light text-[#043927] md:text-5xl">
              Visual Archive &amp;{" "}
              <span className="font-semibold">Showcase</span>
            </h2>
            <p className="mt-3 max-w-lg text-sm text-gray-500">
              Switch between editorial Bento Mosaic and Grid layouts, or filter
              directly by photos and video tours.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Search Input */}
            <div className="relative w-full sm:w-64">
              <Search
                size={15}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                placeholder="Search moments..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-full border border-gray-200 bg-[#f7f5ef] py-2.5 pl-10 pr-8 text-xs text-gray-800 outline-none transition focus:border-[#C9A45C] focus:bg-white"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                  aria-label="Clear search"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {/* Photos / Videos Pill Switch */}
            <div className="inline-flex rounded-full border border-gray-200 bg-[#f7f5ef] p-1">
              {(
                [
                  ["all", "All"],
                  ["image", "Photos"],
                  ["video", "Videos"],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setMediaFilter(value)}
                  className={`rounded-full px-3.5 py-1.5 text-[11px] font-semibold transition ${
                    mediaFilter === value
                      ? "bg-[#043927] text-white shadow-xs"
                      : "text-gray-600 hover:text-[#043927]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Mosaic vs Grid Switch */}
            <div
              className="hidden rounded-full border border-gray-200 bg-[#f7f5ef] p-1 sm:inline-flex"
              aria-label="Gallery layout view"
            >
              <button
                type="button"
                onClick={() => setViewMode("mosaic")}
                title="Bento Mosaic View"
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold transition ${
                  viewMode === "mosaic"
                    ? "bg-[#C9A45C] text-[#043927] shadow-xs"
                    : "text-gray-600 hover:text-[#043927]"
                }`}
              >
                <Rows3 size={13} />
                Mosaic
              </button>
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                title="Uniform Grid View"
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold transition ${
                  viewMode === "grid"
                    ? "bg-[#C9A45C] text-[#043927] shadow-xs"
                    : "text-gray-600 hover:text-[#043927]"
                }`}
              >
                <LayoutGrid size={13} />
                Grid
              </button>
            </div>
          </div>
        </div>

        {/* CATEGORY TABS + LIVE COUNT */}
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 pb-4">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {DISPLAY_CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => {
                  setLoading(true);
                  setActiveCategory(category);
                }}
                className={`shrink-0 rounded-full px-5 py-2.5 text-xs font-semibold uppercase tracking-wider transition-all duration-200 ${
                  activeCategory === category
                    ? "bg-[#043927] text-white shadow-sm"
                    : "bg-[#f7f5ef] text-gray-600 hover:bg-[#e8eee9] hover:text-[#043927]"
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="inline-flex items-center gap-2 rounded-full border border-[#C9A45C]/30 bg-[#f7f5ef] px-4 py-2 text-xs font-semibold text-[#043927]">
            <Sparkles size={14} className="text-[#C9A45C]" />
            <span>
              {filteredItems.length}{" "}
              {filteredItems.length === 1 ? "Moment" : "Moments"}
            </span>
          </div>
        </div>

        {/* LOADING INDICATOR */}
        {loading && (
          <div className="flex items-center justify-center py-24">
            <Loader2 className="h-8 w-8 animate-spin text-[#043927]" />
            <span className="ml-3 text-sm font-medium text-gray-500">
              Curating visual showcase...
            </span>
          </div>
        )}

        {/* CREATIVE BENTO MOSAIC / UNIFORM GRID */}
        {!loading && filteredItems.length > 0 && (
          <div
            className={`grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 ${
              viewMode === "mosaic" ? "lg:auto-rows-[270px]" : ""
            }`}
          >
            {filteredItems.map((item, index) => {
              const mediaUrl = getGalleryMediaUrl(item.file_url);
              const cardThumb = getGalleryCardThumbnail(item);
              const parsedVideo = parseGalleryVideoSource(
                item.video_url || item.file_url
              );
              const displayCat =
                BACKEND_TO_DISPLAY_CATEGORY[item.category] || item.category;

              // Asymmetric Bento spans in Mosaic mode
              const isSpotlight = viewMode === "mosaic" && index === 0;
              const isTall =
                viewMode === "mosaic" && index > 0 && index % 5 === 2;
              const isWide =
                viewMode === "mosaic" &&
                index > 0 &&
                index % 6 === 4 &&
                !isTall;

              const spanClasses = isSpotlight
                ? "sm:col-span-2 lg:col-span-2 lg:row-span-2"
                : isTall
                ? "lg:row-span-2"
                : isWide
                ? "sm:col-span-2 lg:col-span-2"
                : "";

              const aspectClasses =
                viewMode === "mosaic"
                  ? "h-[280px] sm:h-[300px] lg:h-full"
                  : "aspect-[4/3]";

              return (
                <article
                  key={item.id}
                  onClick={() => setSelectedItem(item)}
                  className={`group relative cursor-pointer overflow-hidden rounded-3xl border border-[#043927]/10 bg-[#043927] text-left shadow-sm transition-all duration-500 hover:-translate-y-1 hover:border-[#C9A45C] hover:shadow-[0_20px_45px_rgba(4,57,39,0.22)] ${spanClasses}`}
                >
                  <div className={`relative w-full overflow-hidden ${aspectClasses}`}>
                    {item.media_type === "video" ? (
                      <div className="relative h-full w-full bg-black">
                        {cardThumb ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={cardThumb}
                            alt={item.title}
                            className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                            loading={index > 2 ? "lazy" : "eager"}
                          />
                        ) : parsedVideo.kind === "instagram" ? (
                          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#833ab4] via-[#fd1d1d] to-[#fcb045] p-6 text-center text-white">
                            <p className="text-xs font-bold uppercase tracking-[0.25em] opacity-90">
                              {parsedVideo.label}
                            </p>
                          </div>
                        ) : null}
                        <div className="absolute inset-0 flex items-center justify-center bg-black/25">
                          <span className="flex h-16 w-16 items-center justify-center rounded-full border border-white/75 bg-white/20 text-white shadow-lg backdrop-blur-md transition duration-300 group-hover:scale-110 group-hover:border-[#C9A45C] group-hover:bg-[#C9A45C] group-hover:text-[#043927]">
                            <Play size={24} fill="currentColor" />
                          </span>
                        </div>
                      </div>
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={mediaUrl}
                        alt={item.alt_text || item.title}
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                        loading={index > 2 ? "lazy" : "eager"}
                      />
                    )}

                    {/* Luxury Gradient Scrim */}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#021d15] via-[#021d15]/30 to-transparent opacity-85 transition duration-300 group-hover:opacity-95" />

                    {/* Top Bar: Category Pill + Editorial Frame Number */}
                    <div className="absolute inset-x-4 top-4 z-10 flex items-center justify-between gap-2 sm:inset-x-5 sm:top-5">
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-[#C9A45C] px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-[#043927] shadow-sm">
                          {displayCat}
                        </span>
                        {item.media_type === "video" && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-black/65 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur-xs">
                            <Film size={11} /> {parsedVideo.label}
                          </span>
                        )}
                      </div>

                      <span className="rounded-full border border-white/20 bg-black/35 px-2.5 py-0.5 font-mono text-[10px] text-white/80 backdrop-blur-xs">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>

                    {/* Content Footer */}
                    <div className="absolute bottom-0 left-0 w-full p-5 text-white sm:p-6">
                      <div className="flex items-end justify-between gap-4">
                        <div className="max-w-[85%]">
                          <h3
                            className={`font-semibold leading-snug text-white transition-colors group-hover:text-[#e9cf96] ${
                              isSpotlight
                                ? "text-xl md:text-3xl"
                                : "text-lg md:text-xl"
                            }`}
                          >
                            {item.title}
                          </h3>
                          {item.description && (
                            <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-white/80">
                              {item.description}
                            </p>
                          )}
                        </div>

                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/40 text-white transition duration-300 group-hover:border-[#C9A45C] group-hover:bg-[#C9A45C] group-hover:text-[#043927]">
                          <ArrowUpRight size={17} />
                        </span>
                      </div>
                    </div>

                    {/* Animated Gold Sweep Line */}
                    <span className="pointer-events-none absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-[#C9A45C] transition-transform duration-500 group-hover:scale-x-100" />
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* EMPTY STATE */}
        {!loading && filteredItems.length === 0 && (
          <div className="rounded-3xl border border-dashed border-gray-300 bg-[#f7f5ef] py-20 text-center">
            <Images size={40} className="mx-auto mb-3 text-[#C9A45C]" />
            <p className="text-base font-semibold text-[#043927]">
              No matching gallery moments found
            </p>
            <p className="mt-1 text-xs text-gray-500">
              Try resetting your category, media filter, or search keywords.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory("All");
                setMediaFilter("all");
                setSearchQuery("");
              }}
              className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#043927] px-5 py-2.5 text-xs font-semibold text-[#043927] transition hover:bg-[#043927] hover:text-white"
            >
              <RefreshCw size={13} />
              Reset All Filters
            </button>
          </div>
        )}
      </div>

      {/* CINEMATIC FULLSCREEN LIGHTBOX WITH FILMSTRIP */}
      {selectedItem && (
        <GalleryModal
          item={selectedItem}
          items={filteredItems}
          currentIndex={selectedIndex}
          totalCount={filteredItems.length}
          onClose={() => setSelectedItem(null)}
          onNavigate={navigatePreview}
          onSelect={(item) => setSelectedItem(item)}
        />
      )}
    </section>
  );
}
