"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  Compass,
  ExternalLink,
  Home,
  MapPin,
  Navigation,
  Phone,
  X,
  ZoomIn,
} from "lucide-react";
import {
  attachMagneticButton,
  attachTiltCard,
  ensureGsapPlugins,
  gsap,
  prefersReducedMotion,
} from "@/lib/gsap-interactions";

const GUEST_HOUSE_EMBED_URL =
  "https://www.google.com/maps/embed?pb=!1m17!1m12!1m3!1d1130.6291837745355!2d72.47937902933717!3d22.89705613846508!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m2!1m1!2zMjLCsDUzJzQ5LjMiTiA3MsKwMjgnNDcuNiJF!5e1!3m2!1sen!2sin!4v1798273609092!5m2!1sen!2sin";

export const GUEST_HOUSE_MAPS_URL =
  "https://www.google.com/maps/search/?api=1&query=22.897056,72.479889";

interface GuestHousePhoto {
  src: string;
  alt: string;
  badge: string;
  title: string;
  subtitle: string;
}

const GUEST_HOUSE_PHOTOS: GuestHousePhoto[] = [
  {
    src: "/images/rameshwar-paradise-villa-67.jpg",
    alt: "Guest House Bungalow 67 at Rameshwar Paradise",
    badge: "Villa No. 67",
    title: "Guest House Exterior",
    subtitle: "67, Rameshwar Paradise",
  },
  {
    src: "/images/rameshwar-paradise-guest-house.jpg",
    alt: "Rameshwar Paradise Guest House entrance signage",
    badge: "Main Gate",
    title: "Entrance Landmark",
    subtitle: "Rameshwar Paradise Signage",
  },
];

export default function GuestHouseLocation() {
  const sectionRef = useRef<HTMLElement>(null);
  const mapsBtnRef = useRef<HTMLAnchorElement>(null);
  const [previewPhoto, setPreviewPhoto] = useState<GuestHousePhoto | null>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    ensureGsapPlugins();

    const cleanups: Array<() => void> = [];
    if (mapsBtnRef.current) {
      cleanups.push(attachMagneticButton(mapsBtnRef.current, 0.2));
    }
    const section = sectionRef.current;
    if (section) {
      const photos = section.querySelectorAll<HTMLElement>("[data-guest-photo]");
      photos.forEach((el) => {
        cleanups.push(attachTiltCard(el, 4));
      });
    }

    const ctx = gsap.context(() => {
      gsap.from("[data-guest-head]", {
        y: 30,
        opacity: 0,
        duration: 0.72,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: "[data-guest-head]",
          start: "top 86%",
          once: true,
        },
      });

      gsap.from("[data-guest-shell]", {
        y: 36,
        opacity: 0,
        duration: 0.82,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: "[data-guest-shell]",
          start: "top 85%",
          once: true,
        },
      });

      gsap.from("[data-guest-spec]", {
        x: -20,
        opacity: 0,
        duration: 0.55,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: "[data-guest-specs]",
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
    if (!previewPhoto) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setPreviewPhoto(null);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [previewPhoto]);

  return (
    <section
      ref={sectionRef}
      id="guest-house"
      aria-labelledby="guest-house-heading"
      className="relative overflow-hidden bg-[#f7f5ef] py-16 md:py-24"
    >
      {/* Subtle Ambient Gold & Forest Accents */}
      <div className="pointer-events-none absolute -left-24 top-12 h-72 w-72 rounded-full bg-[#043927]/8 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-12 h-80 w-80 rounded-full bg-[#C9A45C]/15 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        {/* Section Title Bar */}
        <div
          data-guest-head
          className="mb-8 flex flex-wrap items-end justify-between gap-4"
        >
          <div>
            <div className="mb-3 flex items-center gap-3">
              <span className="h-px w-8 bg-[#C9A45C]" />
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#a17d37]">
                Hospitality &amp; Site Visit Hub
              </span>
            </div>

            <h2
              id="guest-house-heading"
              className="text-3xl font-bold leading-tight tracking-tight text-[#043927] sm:text-4xl lg:text-5xl"
            >
              Visit Our{" "}
              <span className="text-[#b2965d]">Guest House</span>
            </h2>
          </div>

          <p className="max-w-md text-sm leading-relaxed text-gray-600">
            Arrive at{" "}
            <span className="font-semibold text-[#043927]">
              67, Rameshwar Paradise
            </span>{" "}
            — our dedicated hospitality villa for visiting investors, channel
            partners, and Dholera SIR site tours.
          </p>
        </div>

        {/* Main Architectural Container */}
        <div
          data-guest-shell
          className="overflow-hidden rounded-3xl border border-[#C9A45C]/35 bg-white shadow-[0_20px_55px_rgba(4,57,39,0.12)]"
        >
          <div className="grid lg:grid-cols-[1.02fr_1.28fr]">
            {/* Left Dual Photo Showcase & Specs Panel */}
            <div className="flex flex-col justify-between bg-[#043927] p-6 text-white sm:p-8 lg:p-9">
              <div>
                {/* Creative Staggered Two-Photo Gallery */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {GUEST_HOUSE_PHOTOS.map((photo, idx) => (
                    <button
                      key={photo.src}
                      data-guest-photo
                      type="button"
                      onClick={() => setPreviewPhoto(photo)}
                      aria-label={`Inspect ${photo.title}`}
                      className={`group relative overflow-hidden rounded-2xl border border-[#C9A45C]/45 bg-[#02251c] p-1 text-left shadow-xl transition hover:border-[#C9A45C] ${
                        idx === 0 ? "sm:-translate-y-1" : "sm:translate-y-1"
                      }`}
                    >
                      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl">
                        <Image
                          src={photo.src}
                          alt={photo.alt}
                          fill
                          unoptimized
                          sizes="(max-width: 1024px) 50vw, 240px"
                          className="object-cover object-center transition duration-700 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#021d15]/95 via-[#021d15]/20 to-transparent" />

                        <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-[#C9A45C] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#043927] shadow">
                          <Compass size={10} />
                          {photo.badge}
                        </span>

                        <span className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-black/50 text-white opacity-85 backdrop-blur-xs transition group-hover:bg-[#C9A45C] group-hover:text-[#043927]">
                          <ZoomIn size={13} />
                        </span>

                        <div className="absolute bottom-2.5 left-3 right-3">
                          <p className="text-xs font-bold tracking-wide text-[#e8cf96]">
                            {photo.title}
                          </p>
                          <p className="text-[10px] text-white/80">
                            {photo.subtitle}
                          </p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>

                {/* Location Specs */}
                <div data-guest-specs className="mt-6 space-y-3">
                  <div
                    data-guest-spec
                    className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-white/5 p-4"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#C9A45C] text-[#043927]">
                      <Home size={18} />
                    </div>
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-white/50">
                        Guest House Address
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-white">
                        67, Rameshwar Paradise
                      </p>
                    </div>
                  </div>

                  <div
                    data-guest-spec
                    className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-white/5 p-4"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#C9A45C]">
                      <MapPin size={18} />
                    </div>
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-white/50">
                        Exact Pin Coordinates
                      </p>
                      <p className="mt-0.5 text-sm font-medium text-white/85">
                        22°53&apos;49.3&quot;N 72°28&apos;47.6&quot;E (Gujarat, India)
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  ref={mapsBtnRef}
                  href={GUEST_HOUSE_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#C9A45C] px-5 py-3 text-sm font-semibold text-[#111111] transition hover:bg-white sm:flex-none"
                >
                  Open in Google Maps
                  <ExternalLink size={15} />
                </a>

                <a
                  href="tel:+919773892312"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/25 px-5 py-3 text-sm font-semibold text-white transition hover:border-[#C9A45C] hover:text-[#C9A45C] sm:flex-none"
                >
                  <Phone size={15} />
                  Call for Visit
                </a>
              </div>
            </div>

            {/* Right Interactive Map Frame */}
            <div className="flex flex-col bg-gray-100">
              <div className="flex items-center justify-between border-b border-gray-200 bg-white px-5 py-3.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#043927]">
                  <Navigation size={14} className="text-[#C9A45C]" />
                  <span>Interactive Satellite &amp; Street Directions</span>
                </div>
                <span className="rounded-full bg-[#043927]/5 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#043927]">
                  Verified Pin
                </span>
              </div>

              <div className="relative flex-1 min-h-[380px] lg:min-h-[540px]">
                <iframe
                  src={GUEST_HOUSE_EMBED_URL}
                  className="h-full min-h-[380px] w-full border-0 lg:min-h-[540px]"
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                  title="HR Realty Guest House — 67, Rameshwar Paradise"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Photo Preview Lightbox */}
      {previewPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={previewPhoto.title}
          onClick={() => setPreviewPhoto(null)}
          className="fixed inset-0 z-[1250] flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-3xl overflow-hidden rounded-3xl border border-[#C9A45C]/45 bg-[#043927] p-3 shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setPreviewPhoto(null)}
              aria-label="Close photo preview"
              className="absolute right-5 top-5 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white transition hover:bg-[#C9A45C] hover:text-[#043927]"
            >
              <X size={18} />
            </button>

            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-black">
              <Image
                src={previewPhoto.src}
                alt={previewPhoto.alt}
                fill
                unoptimized
                sizes="(max-width: 1024px) 100vw, 800px"
                className="object-contain"
              />
            </div>

            <div className="flex items-center justify-between px-2 pb-1 pt-3 text-white">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#C9A45C]">
                  {previewPhoto.badge}
                </p>
                <p className="text-sm font-semibold">{previewPhoto.title}</p>
              </div>
              <p className="text-xs text-white/70">{previewPhoto.subtitle}</p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
