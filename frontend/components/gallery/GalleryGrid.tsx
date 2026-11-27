"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import {
  ArrowUpRight,
  Images,
  Play,
  Search,
  X,
  Loader2,
  RefreshCw,
  Film,
} from "lucide-react";
import {
  getPublicGallery,
  getGalleryMediaUrl,
  FALLBACK_GALLERY_ITEMS,
  DISPLAY_CATEGORIES,
  CATEGORY_MAP,
  BACKEND_TO_DISPLAY_CATEGORY,
  DisplayCategory,
  GalleryItem,
} from "@/lib/gallery";
import GalleryModal from "./GalleryModal";

export default function GalleryGrid() {
  const [items, setItems] = useState<GalleryItem[]>(FALLBACK_GALLERY_ITEMS);
  const [activeCategory, setActiveCategory] = useState<DisplayCategory>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedItem, setSelectedItem] = useState<GalleryItem | null>(null);
  const [loading, setLoading] = useState(true);

  // Fetch from backend API
  const loadGalleryData = useCallback(async () => {
    setLoading(true);
    try {
      const backendCategory = CATEGORY_MAP[activeCategory];
      const data = await getPublicGallery(
        backendCategory === "all" ? undefined : backendCategory
      );

      if (data && data.length > 0) {
        setItems(data);
      } else {
        if (backendCategory === "all") {
          setItems(FALLBACK_GALLERY_ITEMS);
        } else {
          setItems(
            FALLBACK_GALLERY_ITEMS.filter(
              (item) => item.category === backendCategory
            )
          );
        }
      }
    } catch (err) {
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
      setLoading(false);
    }
  }, [activeCategory]);

  useEffect(() => {
    loadGalleryData();
  }, [loadGalleryData]);

  // Client-side search and category filtering
  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const backendCategory = CATEGORY_MAP[activeCategory];
      const matchesCategory =
        backendCategory === "all" || item.category === backendCategory;

      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        (item.description && item.description.toLowerCase().includes(q)) ||
        (item.alt_text && item.alt_text.toLowerCase().includes(q));

      return matchesCategory && matchesSearch;
    });
  }, [items, activeCategory, searchQuery]);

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
        {/* HEADER & SEARCH BAR */}
        <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.3em] text-[#a17d37]">
              The Collection
            </p>
            <h2 className="text-4xl font-light text-[#043927] md:text-5xl">
              Explore Our Gallery
            </h2>
            <p className="mt-3 max-w-lg text-sm text-gray-500">
              Browse through verified on-ground photos, master plans, video
              tours, and corporate milestones.
            </p>
          </div>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            {/* Search Input */}
            <div className="relative w-full sm:w-64">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                placeholder="Search media..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-none border border-gray-200 bg-[#fafaf7] py-2.5 pl-9 pr-3 text-xs outline-none transition focus:border-[#C9A45C] focus:bg-white"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                  aria-label="Clear search"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {/* Items Badge */}
            <div className="flex shrink-0 items-center gap-2 border border-gray-100 bg-[#f8f8f5] px-4 py-2.5 text-xs text-gray-600">
              <Images size={16} className="text-[#C9A45C]" />
              <span>
                {filteredItems.length}{" "}
                {filteredItems.length === 1 ? "Item" : "Items"}
              </span>
            </div>
          </div>
        </div>

        {/* CATEGORY TABS */}
        <div className="mb-10 flex gap-2 overflow-x-auto border-b border-gray-200 pb-4">
          {DISPLAY_CATEGORIES.map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`shrink-0 px-5 py-3 text-xs font-semibold uppercase tracking-wider transition-all duration-200 ${
                activeCategory === category
                  ? "bg-[#043927] text-white shadow-sm"
                  : "bg-[#f5f5f0] text-gray-600 hover:bg-[#e8eee9] hover:text-[#043927]"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* LOADING INDICATOR */}
        {loading && (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-[#043927]" />
            <span className="ml-3 text-sm text-gray-500">
              Loading gallery...
            </span>
          </div>
        )}

        {/* MEDIA GRID */}
        {!loading && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item, index) => {
              const mediaUrl = getGalleryMediaUrl(item.file_url);
              const displayCat =
                BACKEND_TO_DISPLAY_CATEGORY[item.category] || item.category;

              const isFeatured = index === 0 && activeCategory === "All";

              return (
                <article
                  key={item.id}
                  onClick={() => setSelectedItem(item)}
                  className={`group relative block cursor-pointer overflow-hidden bg-[#043927] text-left transition-all duration-300 hover:shadow-xl ${
                    isFeatured ? "lg:col-span-2" : ""
                  }`}
                >
                  <div
                    className={`relative overflow-hidden ${
                      isFeatured ? "aspect-[16/9]" : "aspect-[4/3]"
                    }`}
                  >
                    {item.media_type === "video" ? (
                      <div className="relative h-full w-full bg-black">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={
                            item.thumbnail_url
                              ? getGalleryMediaUrl(item.thumbnail_url)
                              : "https://images.unsplash.com/photo-1511818966892-d7d671e672a2?w=1000"
                          }
                          alt={item.title}
                          className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                          loading={index > 2 ? "lazy" : "eager"}
                        />
                        <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                          <span className="flex h-16 w-16 items-center justify-center rounded-full border border-white/70 bg-white/20 text-white backdrop-blur-sm transition duration-300 group-hover:scale-110 group-hover:bg-[#C9A45C] group-hover:text-[#043927]">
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

                    {/* Gradient Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#021d15]/95 via-[#021d15]/40 to-transparent opacity-85 transition duration-300 group-hover:opacity-95" />

                    {/* Category Pill */}
                    <div className="absolute left-5 top-5 z-10 flex items-center gap-2">
                      <span className="bg-[#C9A45C] px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-[#043927] shadow-sm">
                        {displayCat}
                      </span>
                      {item.media_type === "video" && (
                        <span className="flex items-center gap-1 bg-black/60 px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur-sm">
                          <Film size={11} /> Video
                        </span>
                      )}
                    </div>

                    {/* Content Details */}
                    <div className="absolute bottom-0 left-0 w-full p-6 text-white">
                      <div className="flex items-end justify-between gap-4">
                        <div className="max-w-[85%]">
                          <h3 className="text-lg font-semibold leading-snug md:text-xl">
                            {item.title}
                          </h3>
                          {item.description && (
                            <p className="mt-1 line-clamp-2 text-xs text-white/75">
                              {item.description}
                            </p>
                          )}
                        </div>

                        <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-white/50 text-white transition duration-300 group-hover:border-[#C9A45C] group-hover:bg-[#C9A45C] group-hover:text-[#043927]">
                          <ArrowUpRight size={18} />
                        </span>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* EMPTY STATE */}
        {!loading && filteredItems.length === 0 && (
          <div className="border border-dashed border-gray-300 bg-[#fafaf7] py-20 text-center">
            <Images size={40} className="mx-auto mb-3 text-gray-300" />
            <p className="text-base font-medium text-gray-700">
              No gallery media found
            </p>
            <p className="mt-1 text-xs text-gray-500">
              Try selecting another category or clearing your search query.
            </p>
            <button
              onClick={() => {
                setActiveCategory("All");
                setSearchQuery("");
              }}
              className="mt-5 inline-flex items-center gap-2 border border-[#043927] px-4 py-2 text-xs font-semibold text-[#043927] hover:bg-[#043927] hover:text-white"
            >
              <RefreshCw size={13} />
              Reset Filters
            </button>
          </div>
        )}
      </div>

      {/* FULLSCREEN PREVIEW MODAL */}
      {selectedItem && (
        <GalleryModal
          item={selectedItem}
          currentIndex={selectedIndex}
          totalCount={filteredItems.length}
          onClose={() => setSelectedItem(null)}
          onNavigate={navigatePreview}
        />
      )}
    </section>
  );
}
