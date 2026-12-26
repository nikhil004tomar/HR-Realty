"use client";

import { useEffect, useCallback } from "react";
import { ArrowLeft, ArrowRight, ExternalLink, Film, Play, X } from "lucide-react";
import {
  BACKEND_TO_DISPLAY_CATEGORY,
  GalleryItem,
  getGalleryCardThumbnail,
  getGalleryMediaUrl,
  parseGalleryVideoSource,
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

  const rawVideoOrMedia = item.video_url || item.file_url;
  const mediaSource = getGalleryMediaUrl(rawVideoOrMedia);
  const parsedVideo = parseGalleryVideoSource(rawVideoOrMedia);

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
      {totalCount > 1 && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onNavigate(-1);
          }}
          aria-label="Previous media"
          className="absolute left-3 z-30 flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-black/40 text-white transition hover:border-[#C9A45C] hover:bg-[#C9A45C] hover:text-[#043927] md:left-8"
        >
          <ArrowLeft size={18} />
        </button>
      )}

      {/* Modal Content */}
      <div
        className="relative flex w-full max-w-5xl flex-col items-center"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative flex w-full items-center justify-center overflow-hidden rounded-2xl border border-white/15 bg-black shadow-2xl">
          {item.media_type === "video" ? (
            parsedVideo.kind === "youtube" && parsedVideo.autoplayEmbedUrl ? (
              <iframe
                key={parsedVideo.autoplayEmbedUrl}
                src={parsedVideo.autoplayEmbedUrl}
                title={item.title}
                className="aspect-video max-h-[68vh] w-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            ) : parsedVideo.kind === "instagram" && parsedVideo.embedUrl ? (
              <div className="flex w-full justify-center bg-neutral-950 py-2">
                <iframe
                  key={parsedVideo.embedUrl}
                  src={parsedVideo.embedUrl}
                  title={item.title}
                  className="h-[66vh] min-h-[440px] w-full max-w-[420px] rounded-xl border-0 bg-white"
                  allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                  allowFullScreen
                />
              </div>
            ) : (
              <video
                key={mediaSource}
                src={mediaSource}
                controls
                autoPlay
                playsInline
                className="max-h-[68vh] w-full object-contain"
              />
            )
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={mediaSource}
              alt={item.alt_text || item.title}
              className="max-h-[68vh] w-full object-contain"
            />
          )}
        </div>

        {/* Caption & Metadata */}
        <div className="mt-4 flex w-full flex-col justify-between gap-3 border-t border-white/10 pt-4 text-white sm:flex-row sm:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded-full bg-[#C9A45C] px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#043927]">
                {displayCategory}
              </span>
              {item.media_type === "video" && (
                <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-white/90">
                  <Film size={11} /> {parsedVideo.label}
                </span>
              )}
              {(parsedVideo.kind === "youtube" ||
                parsedVideo.kind === "instagram") && (
                <a
                  href={parsedVideo.rawUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#C9A45C] underline-offset-2 hover:underline"
                >
                  Open on {parsedVideo.kind === "youtube" ? "YouTube" : "Instagram"}
                  <ExternalLink size={11} />
                </a>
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
              const thumbSrc = getGalleryCardThumbnail(thumb);

              return (
                <button
                  key={thumb.id}
                  type="button"
                  onClick={() => onSelect(thumb)}
                  className={`relative h-14 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                    isActive
                      ? "scale-105 border-[#C9A45C] opacity-100"
                      : "border-white/15 opacity-55 hover:opacity-90"
                  }`}
                  title={thumb.title}
                >
                  {thumbSrc ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={thumbSrc}
                      alt={thumb.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#833ab4] via-[#fd1d1d] to-[#fcb045] text-white">
                      <Play size={14} fill="currentColor" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Navigation Next */}
      {totalCount > 1 && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onNavigate(1);
          }}
          aria-label="Next media"
          className="absolute right-3 z-30 flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-black/40 text-white transition hover:border-[#C9A45C] hover:bg-[#C9A45C] hover:text-[#043927] md:right-8"
        >
          <ArrowRight size={18} />
        </button>
      )}
    </div>
  );
}
