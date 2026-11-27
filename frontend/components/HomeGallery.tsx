"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Images,
  Play,
  Film,
  Camera,
} from "lucide-react";
import {
  getPublicGallery,
  getGalleryMediaUrl,
  FALLBACK_GALLERY_ITEMS,
  BACKEND_TO_DISPLAY_CATEGORY,
  GalleryItem,
} from "@/lib/gallery";
import GalleryModal from "@/components/gallery/GalleryModal";

export default function HomeGallery() {
  const [items, setItems] = useState<GalleryItem[]>(FALLBACK_GALLERY_ITEMS);
  const [selectedItem, setSelectedItem] = useState<GalleryItem | null>(null);

  useEffect(() => {
    async function loadGallery() {
      try {
        const data = await getPublicGallery();
        if (data && data.length > 0) {
          setItems(data);
        }
      } catch (err) {
        console.warn("Using fallback gallery for home section:", err);
      }
    }

    loadGallery();
  }, []);

  // Duplicate items for continuous seamless loop from right to left
  const marqueeItems = useMemo(() => {
    if (items.length === 0) return [];
    // Ensure sufficient items for a smooth loop across wide monitors
    const base = items.length < 6 ? [...items, ...items] : items;
    return [...base, ...base];
  }, [items]);

  const selectedIndex = selectedItem
    ? items.findIndex((i) => i.id === selectedItem.id)
    : -1;

  const navigatePreview = useCallback(
    (direction: number) => {
      if (selectedIndex < 0 || items.length === 0) return;
      const nextIndex =
        (selectedIndex + direction + items.length) % items.length;
      setSelectedItem(items[nextIndex]);
    },
    [selectedIndex, items]
  );

  return (
    <section className="relative overflow-hidden bg-[#043927] py-20 text-white md:py-28">
      {/* SECTION HEADER */}
      <div className="mx-auto max-w-7xl px-6 md:px-12 lg:px-20">
        <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <div className="mb-3 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.3em] text-[#d5b778]">
              <span className="h-px w-8 bg-[#C9A45C]" />
              Moments & Milestones
            </div>

            <h2 className="text-3xl font-light tracking-tight md:text-5xl">
              Our World,{" "}
              <span className="font-semibold text-[#C9A45C]">In Focus.</span>
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/75 md:text-base">
              Take a visual tour through our verified plotted developments,
              ground site visits, investor conclaves, and rapid infrastructure
              growth in Dholera SIR.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-4">
            <Link
              href="/gallery"
              className="group inline-flex items-center gap-3 border border-[#C9A45C] bg-[#C9A45C] px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#043927] transition-all duration-300 hover:bg-transparent hover:text-white"
            >
              Explore Full Gallery
              <ArrowUpRight
                size={16}
                className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </Link>
          </div>
        </div>
      </div>

      {/* CONTINUOUS AUTO-SCROLL MARQUEE (Right to Left) */}
      <div className="relative w-full overflow-hidden">
        {/* Soft edge gradient fades */}
        <div className="pointer-events-none absolute left-0 top-0 z-10 h-full w-16 bg-gradient-to-r from-[#043927] to-transparent md:w-32" />
        <div className="pointer-events-none absolute right-0 top-0 z-10 h-full w-16 bg-gradient-to-l from-[#043927] to-transparent md:w-32" />

        <div className="gallery-marquee-track py-2">
          {marqueeItems.map((item, index) => {
            const mediaUrl = getGalleryMediaUrl(item.file_url);
            const displayCat =
              BACKEND_TO_DISPLAY_CATEGORY[item.category] || item.category;

            return (
              <div
                key={`${item.id}-${index}`}
                onClick={() => setSelectedItem(item)}
                className="group relative mx-3 w-[290px] shrink-0 cursor-pointer overflow-hidden border border-white/10 bg-[#02251c] transition-all duration-500 hover:-translate-y-1.5 hover:border-[#C9A45C] hover:shadow-[0_12px_30px_rgba(0,0,0,0.4)] sm:w-[340px] md:w-[380px]"
              >
                {/* Media Thumbnail Container */}
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-black/60">
                  {item.media_type === "video" ? (
                    <div className="relative h-full w-full">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={
                          item.thumbnail_url
                            ? getGalleryMediaUrl(item.thumbnail_url)
                            : "https://images.unsplash.com/photo-1511818966892-d7d671e672a2?w=800"
                        }
                        alt={item.title}
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 flex items-center justify-center bg-black/35">
                        <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/80 bg-white/25 text-white backdrop-blur-sm transition-transform duration-300 group-hover:scale-110 group-hover:bg-[#C9A45C] group-hover:text-[#043927]">
                          <Play size={18} fill="currentColor" />
                        </span>
                      </div>
                    </div>
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={mediaUrl}
                      alt={item.alt_text || item.title}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      loading="lazy"
                    />
                  )}

                  {/* Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#021d15] via-transparent to-transparent opacity-80 transition-opacity duration-300 group-hover:opacity-90" />

                  {/* Category Pill */}
                  <div className="absolute left-3.5 top-3.5 z-10 flex items-center gap-2">
                    <span className="bg-[#C9A45C] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#043927] shadow-sm">
                      {displayCat}
                    </span>
                    {item.media_type === "video" && (
                      <span className="flex items-center gap-1 bg-black/70 px-2 py-1 text-[9px] font-semibold uppercase tracking-wider text-white backdrop-blur-sm">
                        <Film size={10} /> Video
                      </span>
                    )}
                  </div>
                </div>

                {/* Card Info */}
                <div className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="line-clamp-1 text-sm font-semibold text-white transition-colors duration-300 group-hover:text-[#C9A45C] md:text-base">
                      {item.title}
                    </h3>
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center border border-white/20 text-white/60 transition-colors duration-300 group-hover:border-[#C9A45C] group-hover:bg-[#C9A45C] group-hover:text-[#043927]">
                      <ArrowUpRight size={14} />
                    </span>
                  </div>

                  {item.description && (
                    <p className="mt-1 line-clamp-2 text-xs text-white/65">
                      {item.description}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* FOOTNOTE INDICATOR */}
      <div className="mt-8 flex items-center justify-center gap-2 text-xs text-white/40">
        <Camera size={14} className="text-[#C9A45C]/70" />
        <span>Hover any card to pause • Click to inspect</span>
      </div>

      {/* FULLSCREEN PREVIEW LIGHTBOX */}
      {selectedItem && (
        <GalleryModal
          item={selectedItem}
          currentIndex={selectedIndex}
          totalCount={items.length}
          onClose={() => setSelectedItem(null)}
          onNavigate={navigatePreview}
        />
      )}
    </section>
  );
}
