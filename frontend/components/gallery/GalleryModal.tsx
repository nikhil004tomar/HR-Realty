"use client";

import { useEffect, useCallback } from "react";
import { ArrowLeft, ArrowRight, Film, X } from "lucide-react";
import {
  GalleryItem,
  getGalleryMediaUrl,
  BACKEND_TO_DISPLAY_CATEGORY,
} from "@/lib/gallery";

interface GalleryModalProps {
  item: GalleryItem;
  items?: GalleryItem[];
  currentIndex: number;
  totalCount: number;
  onClose: () => void;
  onNavigate: (direction: number) => void;
  onSelect?: (item: GalleryItem) => void;
}

export default function GalleryModal({
  item,
  items = [],
  currentIndex,
  totalCount,
  onClose,
  onNavigate,
  onSelect,
}: GalleryModalProps) {
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      } else if (event.key === "ArrowLeft") {
        onNavigate(-1);
      } else if (event.key === "ArrowRight") {
        onNavigate(1);
      }
    },
    [onClose, onNavigate]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  const displayCategory =
    BACKEND_TO_DISPLAY_CATEGORY[item.category] || item.category;

  const mediaSource = getGalleryMediaUrl(item.video_url || item.file_url);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      className="fixed inset-0 z-[1250] flex items-center justify-center bg-black/92 p-4 backdrop-blur-md md:p-8"
      onClick={onClose}
    >
      {/* Close button */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Close preview"
        className="absolute right-4 top-4 z-30 flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-black/40 text-white transition hover:border-[#C9A45C] hover:bg-[#C9A45C] hover:text-[#043927] md:right-6 md:top-6"
      >
        <X size={20} />
      </button>

      {/* Navigation Previous */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onNavigate(-1);
        }}
        aria-label="Previous image"
        className="absolute left-3 z-30 flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-black/40 text-white transition hover:border-[#C9A45C] hover:bg-[#C9A45C] hover:text-[#043927] md:left-8"
      >
        <ArrowLeft size={18} />
      </button>

      {/* Modal Content */}
      <div
        className="relative flex w-full max-w-5xl flex-col items-center"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative flex max-h-[68vh] w-full items-center justify-center overflow-hidden rounded-2xl border border-white/15 bg-black shadow-2xl">
          {item.media_type === "video" ? (
            <video
              src={mediaSource}
              controls
              autoPlay
              playsInline
              className="max-h-[66vh] w-full object-contain"
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={mediaSource}
              alt={item.alt_text || item.title}
              className="max-h-[66vh] w-full object-contain"
            />
          )}
        </div>

        {/* Caption & Metadata */}
        <div className="mt-4 flex w-full flex-col justify-between gap-3 border-t border-white/10 pt-4 text-white sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-3">
              <span className="rounded-full bg-[#C9A45C] px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#043927]">
                {displayCategory}
              </span>
              {item.media_type === "video" && (
                <span className="inline-flex items-center gap-1 text-xs text-white/65">
                  <Film size={12} /> Video Walkthrough
                </span>
              )}
            </div>
            <h3 className="mt-1.5 text-lg font-semibold md:text-xl">
              {item.title}
            </h3>
            {item.description && (
              <p className="mt-1 max-w-2xl text-xs text-white/70">
                {item.description}
              </p>
            )}
          </div>

          <div className="shrink-0 rounded-full border border-white/15 bg-white/5 px-3.5 py-1 text-xs font-medium text-white/75">
            {currentIndex + 1} / {totalCount}
          </div>
        </div>

        {/* Clickable Bottom Thumbnail Filmstrip */}
        {items.length > 1 && onSelect && (
          <div className="mt-4 flex w-full gap-2.5 overflow-x-auto pb-1">
            {items.map((thumb) => {
              const isActive = thumb.id === item.id;
              const thumbSrc =
                thumb.media_type === "video"
                  ? thumb.thumbnail_url
                    ? getGalleryMediaUrl(thumb.thumbnail_url)
                    : "https://images.unsplash.com/photo-1511818966892-d7d671e672a2?w=400"
                  : getGalleryMediaUrl(thumb.file_url);

              return (
                <button
                  key={thumb.id}
                  type="button"
                  onClick={() => onSelect(thumb)}
                  className={`relative h-14 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                    isActive
                      ? "border-[#C9A45C] opacity-100 scale-105"
                      : "border-white/15 opacity-55 hover:opacity-90"
                  }`}
                  title={thumb.title}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={thumbSrc}
                    alt={thumb.title}
                    className="h-full w-full object-cover"
                  />
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Navigation Next */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onNavigate(1);
        }}
        aria-label="Next image"
        className="absolute right-3 z-30 flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-black/40 text-white transition hover:border-[#C9A45C] hover:bg-[#C9A45C] hover:text-[#043927] md:right-8"
      >
        <ArrowRight size={18} />
      </button>
    </div>
  );
}
