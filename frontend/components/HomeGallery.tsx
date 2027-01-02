"use client";

import { useEffect, useRef, useState, useCallback, useMemo } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Camera,
  Film,
  Images,
  Play,
} from "lucide-react";
import {
  getPublicGallery,
  getGalleryMediaUrl,
  getGalleryCardThumbnail,
  parseGalleryVideoSource,
  FALLBACK_GALLERY_ITEMS,
  BACKEND_TO_DISPLAY_CATEGORY,
  CATEGORY_MAP,
  DisplayCategory,
  GalleryItem,
} from "@/lib/gallery";
import GalleryModal from "@/components/gallery/GalleryModal";
import {
  attachMagneticButton,
  ensureGsapPlugins,
  gsap,
  prefersReducedMotion,
} from "@/lib/gsap-interactions";

const HOME_FILTER_TABS: DisplayCategory[] = [
  "All",
  "Projects",
  "Events",
  "Site Visits",
  "Videos",
];

export default function HomeGallery() {
  const sectionRef = useRef<HTMLElement>(null);
  const exploreCtaRef = useRef<HTMLAnchorElement>(null);
  const marqueeWrapRef = useRef<HTMLDivElement>(null);
  const didMountFilterRef = useRef(false);

  const [items, setItems] = useState<GalleryItem[]>(FALLBACK_GALLERY_ITEMS);
  const [activeCategory, setActiveCategory] = useState<DisplayCategory>("All");
  const [selectedItem, setSelectedItem] = useState<GalleryItem | null>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    ensureGsapPlugins();

    const cleanups: Array<() => void> = [];
    if (exploreCtaRef.current) {
      cleanups.push(attachMagneticButton(exploreCtaRef.current, 0.22));
    }

    const ctx = gsap.context(() => {
      gsap.from("[data-gallery-head]", {
        y: 32,
        opacity: 0,
        duration: 0.78,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: "[data-gallery-head]",
          start: "top 86%",
          once: true,
        },
      });

      gsap.from("[data-gallery-pill]", {
        y: 16,
        opacity: 0,
        duration: 0.5,
        stagger: 0.06,
        ease: "power2.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: "[data-gallery-pills]",
          start: "top 88%",
          once: true,
        },
      });
    }, sectionRef);

    return () => {
      ctx.revert();
      cleanups.forEach((fn) => fn());
    };
  }, []);

  useEffect(() => {
    if (!didMountFilterRef.current) {
      didMountFilterRef.current = true;
      return;
    }
    if (prefersReducedMotion() || !marqueeWrapRef.current) return;
    gsap.fromTo(
      marqueeWrapRef.current,
      { opacity: 0.35, y: 12 },
      {
        opacity: 1,
        y: 0,
        duration: 0.45,
        ease: "power2.out",
        clearProps: "transform,opacity",
      },
    );
  }, [activeCategory]);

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

  const filteredItems = useMemo(() => {
    const backendCat = CATEGORY_MAP[activeCategory];
    if (backendCat === "all") return items;
    const matched = items.filter(
      (item) =>
        item.category === backendCat ||
        (backendCat === "videos" && item.media_type === "video")
    );
    return matched.length > 0 ? matched : items;
  }, [items, activeCategory]);

  // Duplicate items for seamless continuous marquee loop
  const marqueeItems = useMemo(() => {
    if (filteredItems.length === 0) return [];
    const base =
      filteredItems.length < 6
        ? [...filteredItems, ...filteredItems, ...filteredItems]
        : filteredItems;
    return [...base, ...base];
  }, [filteredItems]);

  const selectedIndex = selectedItem
    ? filteredItems.findIndex((i) => i.id === selectedItem.id)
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
      ref={sectionRef}
      className="relative overflow-hidden bg-[#043927] py-20 text-white md:py-28"
    >
      {/* Subtle Background Blueprint Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-0 h-80 w-80 rounded-full bg-[#C9A45C]/10 blur-3xl"
      />

      {/* SECTION HEADER */}
      <div className="relative mx-auto max-w-7xl px-6 md:px-12 lg:px-20">
        <div
          data-gallery-head
          className="mb-8 flex flex-col justify-between gap-6 md:flex-row md:items-end"
        >
          <div>
            <div className="mb-3 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.3em] text-[#d5b778]">
              <span className="h-px w-8 bg-[#C9A45C]" />
              Moments &amp; Milestones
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

          <div className="flex shrink-0 flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-medium text-white/80">
              <Images size={14} className="text-[#C9A45C]" />
              <span>{items.length}+ Moments</span>
            </div>

            <Link
              ref={exploreCtaRef}
              href="/gallery"
              className="group inline-flex items-center gap-2.5 rounded-full border border-[#C9A45C] bg-[#C9A45C] px-6 py-3 text-xs font-bold uppercase tracking-wider text-[#043927] transition-all duration-300 hover:bg-transparent hover:text-white"
            >
              Explore Full Gallery
              <ArrowUpRight
                size={15}
                className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </Link>
          </div>
        </div>

        {/* Interactive Quick Filter Pills */}
        <div
          data-gallery-pills
          className="mb-10 flex gap-2 overflow-x-auto pb-1"
        >
          {HOME_FILTER_TABS.map((category) => (
            <button
              key={category}
              data-gallery-pill
              type="button"
              onClick={() => setActiveCategory(category)}
              className={`shrink-0 rounded-full border px-4 py-2 text-[11px] font-semibold uppercase tracking-wider transition ${
                activeCategory === category
                  ? "border-[#C9A45C] bg-[#C9A45C] text-[#043927]"
                  : "border-white/15 bg-white/5 text-white/75 hover:border-[#C9A45C]/60 hover:text-white"
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* CONTINUOUS AUTO-SCROLL MARQUEE */}
      <div ref={marqueeWrapRef} className="relative w-full overflow-hidden">
        <div className="pointer-events-none absolute left-0 top-0 z-10 h-full w-16 bg-gradient-to-r from-[#043927] to-transparent md:w-32" />
        <div className="pointer-events-none absolute right-0 top-0 z-10 h-full w-16 bg-gradient-to-l from-[#043927] to-transparent md:w-32" />

        <div className="gallery-marquee-track py-2">
          {marqueeItems.map((item, index) => {
            const mediaUrl = getGalleryMediaUrl(item.file_url);
            const cardThumb = getGalleryCardThumbnail(item);
            const parsedVideo = parseGalleryVideoSource(
              item.video_url || item.file_url
            );
            const displayCat =
              BACKEND_TO_DISPLAY_CATEGORY[item.category] || item.category;

            return (
              <div
                key={`${item.id}-${index}`}
                onClick={() => setSelectedItem(item)}
                className="group relative mx-3 w-[290px] shrink-0 cursor-pointer overflow-hidden rounded-2xl border border-white/15 bg-[#02251c] transition-all duration-500 hover:-translate-y-1.5 hover:border-[#C9A45C] hover:shadow-[0_16px_36px_rgba(0,0,0,0.45)] sm:w-[340px] md:w-[380px]"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-black/60">
                  {item.media_type === "video" ? (
                    <div className="relative h-full w-full bg-black">
                      {cardThumb ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={cardThumb}
                          alt={item.title}
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                          loading="lazy"
                        />
                      ) : parsedVideo.kind === "instagram" ? (
                        <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#833ab4] via-[#fd1d1d] to-[#fcb045] text-white">
                          <span className="text-[11px] font-bold uppercase tracking-[0.22em]">
                            {parsedVideo.label}
                          </span>
                        </div>
                      ) : null}
                      <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                        <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/80 bg-white/25 text-white backdrop-blur-sm transition-transform duration-300 group-hover:scale-110 group-hover:border-[#C9A45C] group-hover:bg-[#C9A45C] group-hover:text-[#043927]">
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

                  <div className="absolute inset-0 bg-gradient-to-t from-[#021d15] via-transparent to-transparent opacity-80 transition-opacity duration-300 group-hover:opacity-90" />

                  <div className="absolute left-3.5 top-3.5 z-10 flex items-center gap-2">
                    <span className="rounded-full bg-[#C9A45C] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#043927] shadow-sm">
                      {displayCat}
                    </span>
                    {item.media_type === "video" && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-black/70 px-2 py-1 text-[9px] font-semibold uppercase tracking-wider text-white backdrop-blur-sm">
                        <Film size={10} /> {parsedVideo.label}
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="line-clamp-1 text-sm font-semibold text-white transition-colors duration-300 group-hover:text-[#C9A45C] md:text-base">
                      {item.title}
                    </h3>
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/20 text-white/60 transition-colors duration-300 group-hover:border-[#C9A45C] group-hover:bg-[#C9A45C] group-hover:text-[#043927]">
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
      <div className="mt-8 flex items-center justify-center gap-2 text-xs text-white/45">
        <Camera size={14} className="text-[#C9A45C]/75" />
        <span>Hover any frame to pause • Click to open lightbox</span>
      </div>

      {/* FULLSCREEN PREVIEW LIGHTBOX */}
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
