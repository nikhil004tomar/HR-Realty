"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Compass,
  MapPin,
  Maximize2,
  TrendingUp,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import {
  attachMagneticButton,
  attachTiltCard,
  ensureGsapPlugins,
  gsap,
  prefersReducedMotion,
} from "@/lib/gsap-interactions";

const MAP_SRC = "/images/dholera-sir-zoning-map.jpg";

const ZONE_HIGHLIGHTS = [
  { label: "High Access Corridor", dot: "bg-amber-500" },
  { label: "Residential Zone", dot: "bg-yellow-300" },
  { label: "Industrial & I.T.", dot: "bg-purple-600" },
  { label: "Solar Park", dot: "bg-rose-400" },
];

export default function DholeraSIRMap() {
  const sectionRef = useRef<HTMLElement>(null);
  const exploreCtaRef = useRef<HTMLAnchorElement>(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    ensureGsapPlugins();

    const cleanups: Array<() => void> = [];
    if (exploreCtaRef.current) {
      cleanups.push(attachMagneticButton(exploreCtaRef.current, 0.22));
    }

    const section = sectionRef.current;
    if (section) {
      const cards = section.querySelectorAll<HTMLElement>("[data-dholera-card]");
      cards.forEach((card) => {
        cleanups.push(attachTiltCard(card, 4));
      });
    }

    const ctx = gsap.context(() => {
      gsap.from("[data-dholera-head]", {
        y: 32,
        opacity: 0,
        duration: 0.75,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: "[data-dholera-head]",
          start: "top 86%",
          once: true,
        },
      });

      gsap.from("[data-dholera-map]", {
        y: 38,
        scale: 0.985,
        opacity: 0,
        duration: 0.85,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: "[data-dholera-map]",
          start: "top 85%",
          once: true,
        },
      });

      gsap.from("[data-dholera-about]", {
        y: 32,
        opacity: 0,
        duration: 0.75,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: "[data-dholera-about]",
          start: "top 85%",
          once: true,
        },
      });

      gsap.from("[data-dholera-card]", {
        y: 26,
        opacity: 0,
        duration: 0.65,
        stagger: 0.12,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: "[data-dholera-cards-wrap]",
          start: "top 86%",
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
    if (!lightboxOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setLightboxOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxOpen]);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden bg-[#f7f5ef] py-16 sm:py-20 lg:py-24"
    >
      {/* Subtle Ambient Gold & Forest Accents */}
      <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-[#043927]/8 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-10 h-80 w-80 rounded-full bg-[#C9A45C]/15 blur-3xl" />

      <div className="relative mx-auto max-w-[1620px] px-4 sm:px-8 lg:px-12">
        {/* =====================================================
            SECTION HEADING
        ====================================================== */}
        <div
          data-dholera-head
          className="mx-auto mb-10 max-w-3xl text-center lg:mb-12"
        >
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#043927]/15 bg-white px-4 py-2 shadow-xs">
            <span className="h-2 w-2 rounded-full bg-[#C9A45C]" />
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#043927]">
              Dholera Smart City
            </span>
          </div>

          <h2 className="text-4xl font-black tracking-tight text-[#111111] sm:text-5xl lg:text-6xl">
            Explore <span className="text-[#043927]">Dholera SIR</span>
          </h2>

          <div className="mx-auto mt-5 h-[2px] w-20 bg-[#C9A45C]" />

          <p className="mt-5 text-sm leading-7 text-[#111111]/65 sm:text-base">
            Discover the master zoning layout, strategic corridors, and future
            growth zones across Dholera Special Investment Region.
          </p>
        </div>

        {/* =====================================================
            CREATIVE FULL-WIDTH MASTERPLAN SHOWCASE
        ====================================================== */}
        <div data-dholera-map className="mb-12 lg:mb-16">
          <div className="relative overflow-hidden rounded-3xl border border-[#C9A45C]/40 bg-gradient-to-br from-[#043927] via-[#064e35] to-[#02291c] p-3 shadow-[0_24px_70px_rgba(4,57,39,0.2)] sm:p-5 lg:p-6">
            {/* Showcase Top Bar */}
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3 px-2 sm:mb-4">
              <div className="flex items-center gap-2.5 text-white">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#C9A45C]/20 text-[#C9A45C]">
                  <Compass size={17} />
                </span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#C9A45C]">
                    Official Masterplan
                  </p>
                  <p className="text-xs font-semibold text-white sm:text-sm">
                    DSIRDA Zoning &amp; TP Scheme Map
                  </p>
                </div>
              </div>

              {/* Zone Legend Pills & Zoom Button */}
              <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                <div className="hidden items-center gap-3 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 xl:flex">
                  {ZONE_HIGHLIGHTS.map((item) => (
                    <span
                      key={item.label}
                      className="flex items-center gap-1.5 text-[11px] font-medium text-white/85"
                    >
                      <span
                        className={`h-2.5 w-2.5 rounded-full ${item.dot}`}
                      />
                      {item.label}
                    </span>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setZoom(1);
                    setLightboxOpen(true);
                  }}
                  className="inline-flex items-center gap-2 rounded-full border border-[#C9A45C]/60 bg-[#C9A45C] px-4 py-2 text-xs font-bold text-[#111111] shadow-md transition hover:bg-white"
                >
                  <Maximize2 size={14} />
                  Expand Map
                </button>
              </div>
            </div>

            {/* Large Crisp Map Surface */}
            <div
              role="button"
              tabIndex={0}
              onClick={() => {
                setZoom(1);
                setLightboxOpen(true);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setZoom(1);
                  setLightboxOpen(true);
                }
              }}
              aria-label="Click to expand Dholera SIR master zoning map"
              className="group relative cursor-zoom-in overflow-hidden rounded-2xl border border-white/20 bg-white shadow-inner"
            >
              <div className="relative aspect-[3/2] w-full">
                <Image
                  src={MAP_SRC}
                  alt="Dholera SIR zoning and master plan legend map"
                  fill
                  priority
                  unoptimized
                  sizes="(max-width: 1024px) 100vw, 1540px"
                  className="object-contain p-1.5 transition duration-500 group-hover:scale-[1.01] sm:p-3"
                />
              </div>

              {/* Subtle Hover Hint Badge */}
              <div className="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-[#043927]/90 px-3.5 py-1.5 text-xs font-semibold text-white opacity-90 shadow-lg backdrop-blur-xs transition group-hover:bg-[#C9A45C] group-hover:text-[#111111]">
                <ZoomIn size={14} />
                Click to inspect details
              </div>
            </div>
          </div>
        </div>

        {/* =====================================================
            ABOUT DHOLERA EDITORIAL + FEATURE CARDS
        ====================================================== */}
        <div className="grid items-start gap-10 rounded-3xl border border-[#043927]/10 bg-white p-6 shadow-xs sm:p-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14 lg:p-12">
          {/* Left Narrative */}
          <div data-dholera-about>
            <div className="mb-4 flex items-center gap-3">
              <span className="h-[2px] w-10 bg-[#C9A45C]" />
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#043927]">
                About Dholera SIR
              </span>
            </div>

            <h3 className="max-w-xl text-3xl font-black leading-tight tracking-tight text-[#111111] sm:text-4xl">
              A City Built for the{" "}
              <span className="text-[#043927]">Future</span>
            </h3>

            <div className="mt-5 space-y-4 text-sm leading-7 text-[#111111]/70 sm:text-base sm:leading-8">
              <p>
                Dholera Special Investment Region (SIR) is a planned industrial
                and smart city development in Gujarat, designed with modern
                infrastructure and future-ready facilities.
              </p>

              <p>
                Strategically positioned within the Delhi-Mumbai Industrial
                Corridor, Dholera is being developed as a major destination for
                industries, businesses, infrastructure and long-term investment.
              </p>

              <p>
                With planned roads, connectivity, industrial development and
                large-scale infrastructure, Dholera offers an opportunity to
                participate in the growth of one of India&apos;s emerging
                smart-city regions.
              </p>
            </div>

            {/* CTA Buttons */}
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                ref={exploreCtaRef}
                href="/dholera-sir/maps"
                className="group inline-flex w-full items-center justify-center gap-3 rounded-full bg-[#043927] px-6 py-3.5 text-sm font-bold text-white transition-all duration-300 hover:bg-[#111111] sm:w-auto"
              >
                <span>Explore Dholera SIR</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#C9A45C] text-[#111111] transition-transform duration-300 group-hover:translate-x-1">
                  <ArrowRight size={16} strokeWidth={2.5} />
                </span>
              </Link>

              <Link
                href="/dholera-sir/maps"
                className="inline-flex w-full items-center justify-center rounded-full border border-[#111111]/15 px-6 py-3.5 text-sm font-bold text-[#111111] transition-all duration-300 hover:border-[#043927] hover:bg-[#043927] hover:text-white sm:w-auto"
              >
                View Detailed Map
              </Link>
            </div>
          </div>

          {/* Right Feature Cards */}
          <div
            data-dholera-cards-wrap
            className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1"
          >
            <div
              data-dholera-card
              className="flex items-start gap-4 rounded-2xl border border-[#043927]/10 bg-[#f7f5ef]/70 p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#C9A45C]/60 hover:shadow-md"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#043927] text-[#C9A45C]">
                <Building2 size={20} strokeWidth={2} />
              </div>
              <div>
                <h4 className="text-base font-bold text-[#111111]">
                  Smart City
                </h4>
                <p className="mt-1 text-xs leading-5 text-[#111111]/60 sm:text-sm">
                  Planned modern infrastructure across dedicated residential,
                  commercial, and IT zones.
                </p>
              </div>
            </div>

            <div
              data-dholera-card
              className="flex items-start gap-4 rounded-2xl border border-[#043927]/10 bg-[#f7f5ef]/70 p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#C9A45C]/60 hover:shadow-md"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#C9A45C] text-[#043927]">
                <MapPin size={20} strokeWidth={2} />
              </div>
              <div>
                <h4 className="text-base font-bold text-[#111111]">
                  Strategic Location
                </h4>
                <p className="mt-1 text-xs leading-5 text-[#111111]/60 sm:text-sm">
                  Strong regional connectivity anchored by expressways, airport,
                  and DMIC freight corridor.
                </p>
              </div>
            </div>

            <div
              data-dholera-card
              className="flex items-start gap-4 rounded-2xl border border-[#043927]/10 bg-[#f7f5ef]/70 p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#C9A45C]/60 hover:shadow-md"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#043927] text-[#C9A45C]">
                <TrendingUp size={20} strokeWidth={2} />
              </div>
              <div>
                <h4 className="text-base font-bold text-[#111111]">
                  Future Growth
                </h4>
                <p className="mt-1 text-xs leading-5 text-[#111111]/60 sm:text-sm">
                  Engineered for long-term industrial, solar, and plotted
                  investment appreciation.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* =====================================================
          INTERACTIVE FULL-SCREEN MAP LIGHTBOX
      ====================================================== */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Dholera SIR Master Zoning Map Preview"
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-[1200] flex flex-col bg-black/85 p-3 backdrop-blur-sm sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="mx-auto flex h-full w-full max-w-[1600px] flex-col overflow-hidden rounded-2xl border border-[#C9A45C]/40 bg-[#043927] shadow-2xl"
          >
            {/* Lightbox Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-3 text-white">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#C9A45C]">
                  Dholera SIR Masterplan
                </p>
                <p className="text-sm font-semibold">
                  DSIRDA Zoning &amp; Legend Map
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(1, +(z - 0.35).toFixed(2)))}
                  aria-label="Zoom out"
                  className="rounded-lg border border-white/15 bg-white/5 p-2 text-white transition hover:border-[#C9A45C] hover:text-[#C9A45C]"
                >
                  <ZoomOut size={17} />
                </button>
                <span className="min-w-[48px] text-center text-xs font-semibold text-white/80">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(2.4, +(z + 0.35).toFixed(2)))}
                  aria-label="Zoom in"
                  className="rounded-lg border border-white/15 bg-white/5 p-2 text-white transition hover:border-[#C9A45C] hover:text-[#C9A45C]"
                >
                  <ZoomIn size={17} />
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxOpen(false)}
                  aria-label="Close map preview"
                  className="ml-2 rounded-lg bg-[#C9A45C] p-2 text-[#111111] transition hover:bg-white"
                >
                  <X size={17} />
                </button>
              </div>
            </div>

            {/* Scrollable Zoom Canvas */}
            <div className="flex-1 overflow-auto bg-white p-4">
              <div
                className="mx-auto transition-all duration-200"
                style={{ width: `${Math.round(zoom * 100)}%` }}
              >
                <Image
                  src={MAP_SRC}
                  alt="Dholera SIR zoning and master plan legend map"
                  width={1600}
                  height={1094}
                  unoptimized
                  className="h-auto w-full object-contain"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
