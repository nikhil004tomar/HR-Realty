"use client";

import { useEffect, useCallback } from "react";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import {
  GalleryItem,
  getGalleryMediaUrl,
  BACKEND_TO_DISPLAY_CATEGORY,
} from "@/lib/gallery";

interface GalleryModalProps {
  item: GalleryItem;
  currentIndex: number;
  totalCount: number;
  onClose: () => void;
  onNavigate: (direction: number) => void;
}

export default function GalleryModal({
  item,
  currentIndex,
  totalCount,
  onClose,
  onNavigate,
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
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-4 md:p-8"
      onClick={onClose}
    >
      {/* Close button */}
      <button
        onClick={onClose}
        aria-label="Close preview"
        className="absolute right-5 top-5 z-30 flex h-11 w-11 items-center justify-center border border-white/30 text-white transition hover:bg-[#C9A45C] hover:text-[#043927]"
      >
        <X size={20} />
      </button>

      {/* Navigation Previous */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onNavigate(-1);
        }}
        aria-label="Previous image"
        className="absolute left-3 z-30 flex h-11 w-11 items-center justify-center border border-white/30 text-white transition hover:bg-[#C9A45C] hover:text-[#043927] md:left-8"
      >
        <ArrowLeft size={18} />
      </button>

      {/* Modal Content */}
      <div
        className="relative flex w-full max-w-5xl flex-col items-center"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative flex max-h-[75vh] w-full items-center justify-center overflow-hidden rounded-sm bg-black">
          {item.media_type === "video" ? (
            <video
              src={mediaSource}
              controls
              autoPlay
              playsInline
              className="max-h-[72vh] w-full object-contain"
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={mediaSource}
              alt={item.alt_text || item.title}
              className="max-h-[72vh] w-full object-contain"
            />
          )}
        </div>

        {/* Caption & Metadata */}
        <div className="mt-5 flex w-full flex-col justify-between gap-3 border-t border-white/10 pt-4 text-white sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-3">
              <span className="bg-[#C9A45C] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#043927]">
                {displayCategory}
              </span>
              {item.media_type === "video" && (
                <span className="text-xs text-white/60">
                  • Video Recording
                </span>
              )}
            </div>
            <h3 className="mt-1 text-lg font-semibold md:text-xl">
              {item.title}
            </h3>
            {item.description && (
              <p className="mt-1 max-w-2xl text-xs text-white/70">
                {item.description}
              </p>
            )}
          </div>

          <div className="text-right text-xs text-white/50">
            <span>
              {currentIndex + 1} of {totalCount}
            </span>
          </div>
        </div>
      </div>

      {/* Navigation Next */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onNavigate(1);
        }}
        aria-label="Next image"
        className="absolute right-3 z-30 flex h-11 w-11 items-center justify-center border border-white/30 text-white transition hover:bg-[#C9A45C] hover:text-[#043927] md:right-8"
      >
        <ArrowRight size={18} />
      </button>
    </div>
  );
}
