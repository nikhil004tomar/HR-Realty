"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";

/**
 * Single master switch for the seasonal holiday overlay.
 * Set to `false` after the holidays to completely disable all Christmas effects.
 */
export const ENABLE_CHRISTMAS_THEME = true;

const STORAGE_KEY = "hr_realty_christmas_theme";
const FESTIVE_EVENT = "hr-christmas-toggle";

const subscribeNoop = () => () => {};

function subscribeReducedMotion(callback: () => void) {
  const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  mediaQuery.addEventListener("change", callback);
  return () => mediaQuery.removeEventListener("change", callback);
}

function getReducedMotionSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function subscribeFestivePreference(callback: () => void) {
  window.addEventListener(FESTIVE_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(FESTIVE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function getFestivePreferenceSnapshot() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) !== "off";
  } catch {
    return true;
  }
}

interface Snowflake {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  swayAmp: number;
  swaySpeed: number;
  phase: number;
  opacity: number;
}

const TOP_LIGHT_COUNT = 26;
const TOP_LIGHT_COLORS = [
  "#fde047",
  "#f87171",
  "#fffbeb",
  "#6ee7b7",
  "#fbbf24",
];

const GIFT_THEMES = [
  { box: "#dc2626", lid: "#b91c1c", ribbon: "#fde047" },
  { box: "#0f6846", lid: "#043927", ribbon: "#f5c451" },
  { box: "#f5c451", lid: "#d97706", ribbon: "#dc2626" },
  { box: "#0284c7", lid: "#0369a1", ribbon: "#f8fafc" },
];

const THROWN_GIFTS = [
  { x: "4vw", drift: "3vw", delay: "-12.8s", theme: GIFT_THEMES[0] },
  { x: "14vw", drift: "-2vw", delay: "-11.6s", theme: GIFT_THEMES[1] },
  { x: "24vw", drift: "3vw", delay: "-10.3s", theme: GIFT_THEMES[2] },
  { x: "35vw", drift: "-3vw", delay: "-9.0s", theme: GIFT_THEMES[3] },
  { x: "46vw", drift: "2vw", delay: "-7.6s", theme: GIFT_THEMES[0] },
  { x: "57vw", drift: "-2vw", delay: "-6.3s", theme: GIFT_THEMES[1] },
  { x: "68vw", drift: "3vw", delay: "-4.9s", theme: GIFT_THEMES[2] },
  { x: "79vw", drift: "-3vw", delay: "-3.6s", theme: GIFT_THEMES[3] },
  { x: "90vw", drift: "2vw", delay: "-2.2s", theme: GIFT_THEMES[0] },
];

const TREE_GARLAND_LIGHTS: {
  cx: number;
  cy: number;
  cls: string;
}[] = [
  // Strand 1
  { cx: 88, cy: 58, cls: "xmas-twinkle-a" },
  { cx: 100, cy: 64, cls: "xmas-twinkle-b" },
  { cx: 112, cy: 58, cls: "xmas-twinkle-c" },
  // Strand 2
  { cx: 76, cy: 84, cls: "xmas-twinkle-b" },
  { cx: 88, cy: 92, cls: "xmas-twinkle-a" },
  { cx: 100, cy: 96, cls: "xmas-twinkle-c" },
  { cx: 114, cy: 92, cls: "xmas-twinkle-b" },
  { cx: 126, cy: 84, cls: "xmas-twinkle-a" },
  // Strand 3
  { cx: 64, cy: 113, cls: "xmas-twinkle-c" },
  { cx: 79, cy: 122, cls: "xmas-twinkle-a" },
  { cx: 98, cy: 127, cls: "xmas-twinkle-b" },
  { cx: 118, cy: 123, cls: "xmas-twinkle-c" },
  { cx: 136, cy: 113, cls: "xmas-twinkle-a" },
  // Strand 4
  { cx: 52, cy: 145, cls: "xmas-twinkle-a" },
  { cx: 71, cy: 155, cls: "xmas-twinkle-c" },
  { cx: 94, cy: 161, cls: "xmas-twinkle-b" },
  { cx: 119, cy: 158, cls: "xmas-twinkle-a" },
  { cx: 146, cy: 146, cls: "xmas-twinkle-c" },
  // Strand 5
  { cx: 40, cy: 179, cls: "xmas-twinkle-b" },
  { cx: 62, cy: 190, cls: "xmas-twinkle-a" },
  { cx: 89, cy: 196, cls: "xmas-twinkle-c" },
  { cx: 118, cy: 194, cls: "xmas-twinkle-b" },
  { cx: 144, cy: 186, cls: "xmas-twinkle-a" },
  { cx: 160, cy: 177, cls: "xmas-twinkle-c" },
  // Strand 6
  { cx: 28, cy: 212, cls: "xmas-twinkle-c" },
  { cx: 53, cy: 223, cls: "xmas-twinkle-b" },
  { cx: 84, cy: 230, cls: "xmas-twinkle-a" },
  { cx: 118, cy: 229, cls: "xmas-twinkle-c" },
  { cx: 148, cy: 221, cls: "xmas-twinkle-b" },
  { cx: 172, cy: 210, cls: "xmas-twinkle-a" },
];

const TREE_ORNAMENTS: {
  cx: number;
  cy: number;
  r: number;
  hangTop: number;
  variant: "red" | "gold";
}[] = [
  { cx: 96, cy: 61, r: 5.5, hangTop: 48, variant: "red" },
  { cx: 106, cy: 59, r: 4.5, hangTop: 48, variant: "gold" },
  { cx: 102, cy: 84, r: 4.2, hangTop: 71, variant: "gold" },
  { cx: 108, cy: 90, r: 3.8, hangTop: 76, variant: "red" },
  { cx: 114, cy: 109, r: 5, hangTop: 94, variant: "gold" },
  { cx: 74, cy: 138, r: 4.2, hangTop: 122, variant: "gold" },
  { cx: 110, cy: 134, r: 3.8, hangTop: 121, variant: "red" },
  { cx: 84, cy: 171, r: 5.2, hangTop: 156, variant: "gold" },
  { cx: 122, cy: 170, r: 5.2, hangTop: 157, variant: "gold" },
  { cx: 127, cy: 185, r: 3.8, hangTop: 171, variant: "gold" },
  { cx: 136, cy: 204, r: 5.6, hangTop: 187, variant: "red" },
  { cx: 61, cy: 210, r: 4.8, hangTop: 192, variant: "gold" },
  { cx: 114, cy: 242, r: 5.8, hangTop: 227, variant: "gold" },
  { cx: 131, cy: 246, r: 5, hangTop: 225, variant: "red" },
];

function createSnowflake(
  width: number,
  height: number,
  randomY: boolean
): Snowflake {
  return {
    x: Math.random() * width,
    y: randomY ? Math.random() * height : -12 - Math.random() * 24,
    radius: 1.8 + Math.random() * 2.8,
    speedY: 0.45 + Math.random() * 0.9,
    swayAmp: 0.35 + Math.random() * 0.75,
    swaySpeed: 0.008 + Math.random() * 0.014,
    phase: Math.random() * Math.PI * 2,
    opacity: 0.45 + Math.random() * 0.45,
  };
}

export default function ChristmasTheme() {
  const pathname = usePathname();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const mounted = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );
  const festiveEnabled = useSyncExternalStore(
    subscribeFestivePreference,
    getFestivePreferenceSnapshot,
    () => true
  );
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => false
  );

  const isAdminRoute = pathname?.startsWith("/admin") ?? false;
  const shouldRenderOverlay =
    ENABLE_CHRISTMAS_THEME && mounted && !isAdminRoute;

  // Lightweight HTML5 Canvas snowfall loop
  useEffect(() => {
    if (!shouldRenderOverlay || !festiveEnabled) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let flakes: Snowflake[] = [];
    let rafId = 0;
    let tick = 0;

    const getTargetCount = (vw: number) => (vw < 768 ? 22 : 52);

    const resizeCanvas = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = getTargetCount(width);
      if (flakes.length === 0) {
        flakes = Array.from({ length: targetCount }, () =>
          createSnowflake(width, height, true)
        );
      } else if (flakes.length > targetCount) {
        flakes = flakes.slice(0, targetCount);
      } else {
        while (flakes.length < targetCount) {
          flakes.push(createSnowflake(width, height, true));
        }
      }
    };

    const drawFrame = (animate: boolean) => {
      ctx.clearRect(0, 0, width, height);
      tick += 1;

      for (let i = 0; i < flakes.length; i += 1) {
        const flake = flakes[i];

        if (animate) {
          flake.y += flake.speedY;
          flake.x +=
            Math.sin(tick * flake.swaySpeed + flake.phase) * flake.swayAmp;

          if (flake.y > height + 14) {
            flakes[i] = createSnowflake(width, height, false);
          } else if (flake.x > width + 14) {
            flake.x = -10;
          } else if (flake.x < -14) {
            flake.x = width + 10;
          }
        }

        ctx.save();
        ctx.globalAlpha = flake.opacity;
        ctx.shadowColor = "rgba(15, 23, 42, 0.22)";
        ctx.shadowBlur = 3;
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = "rgba(186, 214, 247, 0.8)";
        ctx.lineWidth = 0.8;

        ctx.beginPath();
        ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas, { passive: true });

    if (reducedMotion) {
      drawFrame(false);
      return () => {
        window.removeEventListener("resize", resizeCanvas);
      };
    }

    const loop = () => {
      if (!document.hidden) {
        drawFrame(true);
      }
      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resizeCanvas);
    };
  }, [shouldRenderOverlay, festiveEnabled, reducedMotion]);

  const handleToggleFestive = () => {
    const next = !festiveEnabled;
    try {
      window.localStorage.setItem(STORAGE_KEY, next ? "on" : "off");
    } catch {
      // Ignore storage restrictions
    }
    window.dispatchEvent(new Event(FESTIVE_EVENT));
  };

  if (!shouldRenderOverlay) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1050] overflow-hidden select-none"
    >
      {/* Self-contained GPU-accelerated holiday keyframes */}
      <style>{`
        @keyframes xmasTwinkle {
          0%, 100% {
            opacity: 0.48;
            transform: scale(0.92) translateZ(0);
          }
          50% {
            opacity: 1;
            transform: scale(1.16) translateZ(0);
          }
        }

        @keyframes xmasStarPulse {
          0%, 100% {
            opacity: 0.85;
            transform: scale(0.96) translateZ(0);
          }
          50% {
            opacity: 1;
            transform: scale(1.1) translateZ(0);
          }
        }

        @keyframes xmasSantaBob {
          0%, 100% {
            transform: translate3d(0, 2px, 0) rotate(-1.2deg);
          }
          50% {
            transform: translate3d(0, -3px, 0) rotate(1.2deg);
          }
        }

        @keyframes xmasBellSwing {
          0%, 100% {
            transform: rotate(-3.2deg) translateZ(0);
          }
          50% {
            transform: rotate(3.2deg) translateZ(0);
          }
        }

        @keyframes xmasSleighGlide {
          0% {
            transform: translate3d(-24vw, 6px, 0) scale(0.96);
            opacity: 0;
          }
          5% {
            opacity: 0.96;
          }
          50% {
            transform: translate3d(41vw, -6px, 0) scale(1);
            opacity: 0.98;
          }
          95% {
            opacity: 0.96;
          }
          100% {
            transform: translate3d(106vw, 4px, 0) scale(0.96);
            opacity: 0;
          }
        }

        @keyframes xmasSleighToss {
          0%, 100% {
            transform: rotate(-12deg) translateZ(0);
          }
          50% {
            transform: rotate(24deg) translateZ(0);
          }
        }

        @keyframes xmasGiftFall {
          0% {
            transform: translate3d(var(--gift-x), 18px, 0) scale(0.55) rotate(-14deg);
            opacity: 0;
          }
          5% {
            transform: translate3d(calc(var(--gift-x) + var(--gift-drift) * 0.25), 36px, 0) scale(1) rotate(8deg);
            opacity: 1;
          }
          24% {
            transform: translate3d(calc(var(--gift-x) - var(--gift-drift) * 0.2), 48vh, 0) scale(1.04) rotate(-12deg);
            opacity: 0.98;
          }
          44% {
            transform: translate3d(calc(var(--gift-x) + var(--gift-drift)), 90vh, 0) scale(0.98) rotate(14deg);
            opacity: 0;
          }
          100% {
            transform: translate3d(calc(var(--gift-x) + var(--gift-drift)), 90vh, 0) scale(0.98) rotate(14deg);
            opacity: 0;
          }
        }

        .xmas-twinkle-a {
          animation: xmasTwinkle 2.4s ease-in-out infinite;
          will-change: transform, opacity;
        }
        .xmas-twinkle-b {
          animation: xmasTwinkle 3.1s ease-in-out 0.8s infinite;
          will-change: transform, opacity;
        }
        .xmas-twinkle-c {
          animation: xmasTwinkle 2.7s ease-in-out 1.4s infinite;
          will-change: transform, opacity;
        }
        .xmas-star-pulse {
          transform-box: fill-box;
          transform-origin: center;
          animation: xmasStarPulse 2.8s ease-in-out infinite;
          will-change: transform, opacity;
        }
        .xmas-santa-bob {
          transform-origin: bottom center;
          animation: xmasSantaBob 3.6s ease-in-out infinite;
          will-change: transform;
        }
        .xmas-bell-swing {
          transform-origin: 50% 8%;
          animation: xmasBellSwing 4.2s ease-in-out infinite;
          will-change: transform;
        }
        .xmas-sleigh-run {
          animation: xmasSleighGlide 16s linear infinite;
          will-change: transform, opacity;
        }
        .xmas-sleigh-toss {
          transform-box: fill-box;
          transform-origin: 20% 80%;
          animation: xmasSleighToss 0.9s ease-in-out infinite;
          will-change: transform;
        }
        .xmas-gift-continuous {
          animation: xmasGiftFall 16s linear infinite;
          will-change: transform, opacity;
        }

        @media (prefers-reduced-motion: reduce) {
          .xmas-twinkle-a,
          .xmas-twinkle-b,
          .xmas-twinkle-c,
          .xmas-star-pulse,
          .xmas-santa-bob,
          .xmas-bell-swing,
          .xmas-sleigh-run,
          .xmas-sleigh-toss,
          .xmas-gift-continuous {
            animation: none !important;
          }
        }
      `}</style>

      {festiveEnabled && (
        <>
          {/* 1. Smooth Snowfall Canvas */}
          <canvas
            ref={canvasRef}
            className="pointer-events-none absolute inset-0 h-full w-full"
          />

          {/* 2. Thin Top-Edge Fairy Lights (stays above nav links) */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-5 overflow-hidden">
            <svg
              viewBox="0 0 1200 24"
              preserveAspectRatio="none"
              className="h-5 w-full"
            >
              <path
                d="M0,2 Q60,12 120,2 T240,2 T360,2 T480,2 T600,2 T720,2 T840,2 T960,2 T1080,2 T1200,2"
                fill="none"
                stroke="rgba(167, 243, 208, 0.35)"
                strokeWidth="1.2"
              />
            </svg>
            <div className="absolute inset-x-0 top-0 flex items-start justify-between px-3 sm:px-6">
              {Array.from({ length: TOP_LIGHT_COUNT }).map((_, index) => {
                const color =
                  TOP_LIGHT_COLORS[index % TOP_LIGHT_COLORS.length];
                const animClass =
                  index % 3 === 0
                    ? "xmas-twinkle-a"
                    : index % 3 === 1
                    ? "xmas-twinkle-b"
                    : "xmas-twinkle-c";
                const dropOffset = index % 2 === 0 ? "mt-1" : "mt-2";

                return (
                  <span
                    key={index}
                    className={`inline-block h-2 w-2 rounded-full ${dropOffset} ${
                      index > 13 ? "hidden sm:inline-block" : ""
                    } ${!reducedMotion ? animClass : ""}`}
                    style={{
                      backgroundColor: color,
                      boxShadow: `0 0 7px ${color}`,
                    }}
                  />
                );
              })}
            </div>
          </div>

          {/* 2b. Hanging Twin Golden Christmas Bells Cutout Image (Top-Right below Navbar) */}
          <div
            className={`pointer-events-none absolute right-2 top-[78px] sm:right-6 sm:top-[80px] ${
              !reducedMotion ? "xmas-bell-swing" : ""
            }`}
          >
            <Image
              src="/images/christmas-bells.png"
              alt=""
              width={180}
              height={120}
              unoptimized
              priority
              className="h-[78px] w-auto object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.32)] sm:h-[104px] md:h-[124px]"
            />
          </div>

          {/* 3. Continuous Flying Santa & Reindeer Sleigh (skipped on reduced motion) */}
          {!reducedMotion && (
            <div className="pointer-events-none absolute left-0 top-2.5 sm:top-3.5 xmas-sleigh-run">
              <svg
                width="310"
                height="74"
                viewBox="0 0 320 76"
                fill="none"
                className="h-12 w-auto sm:h-16 drop-shadow-[0_4px_12px_rgba(4,57,39,0.48)]"
              >
                <defs>
                  <linearGradient id="sleighBody3d" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ef4444" />
                    <stop offset="55%" stopColor="#b91c1c" />
                    <stop offset="100%" stopColor="#6b0f0f" />
                  </linearGradient>
                  <linearGradient id="sleighGold3d" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#fef08a" />
                    <stop offset="50%" stopColor="#f59e0b" />
                    <stop offset="100%" stopColor="#b45309" />
                  </linearGradient>
                  <linearGradient id="stardustTrail" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#fde047" stopOpacity="0" />
                    <stop offset="60%" stopColor="#fde047" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#fffbeb" stopOpacity="0.9" />
                  </linearGradient>
                  <radialGradient id="sleighSkin3d" cx="38%" cy="30%" r="70%">
                    <stop offset="0%" stopColor="#fff1e0" />
                    <stop offset="65%" stopColor="#fbd0a8" />
                    <stop offset="100%" stopColor="#d99265" />
                  </radialGradient>
                  <linearGradient id="reindeerLeap3d" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#d97706" />
                    <stop offset="55%" stopColor="#92400e" />
                    <stop offset="100%" stopColor="#451a03" />
                  </linearGradient>
                  <radialGradient id="rudolphNose3d" cx="35%" cy="35%" r="65%">
                    <stop offset="0%" stopColor="#fecaca" />
                    <stop offset="45%" stopColor="#ef4444" />
                    <stop offset="100%" stopColor="#991b1b" />
                  </radialGradient>
                </defs>

                {/* Shimmering Golden Stardust Trail */}
                <path
                  d="M2 52 Q36 58 64 52"
                  stroke="url(#stardustTrail)"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeDasharray="4 4"
                />
                <circle cx="14" cy="48" r="1.5" fill="#fde047" opacity="0.7" />
                <circle cx="28" cy="56" r="1.8" fill="#fffbeb" opacity="0.85" />
                <circle cx="42" cy="46" r="1.3" fill="#fde047" opacity="0.8" />

                {/* Reins */}
                <path
                  d="M126 39 Q168 42 204 34 M138 35 Q192 38 258 31"
                  stroke="url(#sleighGold3d)"
                  strokeWidth="1.2"
                  strokeOpacity="0.85"
                />

                {/* Overflowing Gift Bag in Sleigh */}
                <path
                  d="M66 40 C62 32, 66 23, 74 22 C82 21, 86 30, 84 40 Z"
                  fill="#92400e"
                  stroke="#f59e0b"
                  strokeWidth="0.9"
                />
                <rect
                  x="69"
                  y="17"
                  width="8"
                  height="8"
                  rx="1.5"
                  fill="#0f6846"
                  transform="rotate(-12 73 21)"
                />
                <rect
                  x="72"
                  y="17"
                  width="2"
                  height="8"
                  fill="#fde047"
                  transform="rotate(-12 73 21)"
                />

                {/* Graceful Curved Victorian Sleigh & Filigree Runners */}
                <path
                  d="M50 58 C68 64, 114 63, 128 53 C133 49, 129 44, 124 47 C121 49, 122 52, 125 52"
                  stroke="url(#sleighGold3d)"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
                <path
                  d="M72 53 L72 59 M108 53 L108 58"
                  stroke="url(#sleighGold3d)"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <path
                  d="M60 52 C57 42, 54 34, 62 31 C68 29, 71 39, 82 39 L114 39 C121 39, 126 32, 132 34 C136 35, 130 47, 122 52 Z"
                  fill="url(#sleighBody3d)"
                  stroke="url(#sleighGold3d)"
                  strokeWidth="1.5"
                />
                {/* Sleigh Rim Highlight */}
                <path
                  d="M66 39 C78 43, 108 43, 124 38"
                  stroke="rgba(255,255,255,0.3)"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                />

                {/* Storybook Santa Seated in Sleigh */}
                <g>
                  <path
                    d="M84 39 C84 29, 104 29, 105 39 Z"
                    fill="url(#sleighBody3d)"
                  />
                  {/* Fur Scarf */}
                  <path
                    d="M86 30 Q95 34 104 29"
                    stroke="#ffffff"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />
                  {/* Head & Rosy Nose */}
                  <circle cx="96" cy="23" r="6.5" fill="url(#sleighSkin3d)" />
                  <circle cx="101.5" cy="23" r="1.7" fill="#f07167" />
                  <circle cx="99.5" cy="21" r="0.9" fill="#1e293b" />
                  {/* Billowing Beard */}
                  <path
                    d="M90 24 C89 32, 100 34, 104 27 C101 26, 95 25, 90 24 Z"
                    fill="#ffffff"
                  />
                  {/* Drooping Hat */}
                  <path
                    d="M88 19 C90 10, 100 10, 102 18 Z"
                    fill="url(#sleighBody3d)"
                  />
                  <path
                    d="M91 12 Q84 11 81 15"
                    stroke="#dc2626"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                  />
                  <circle cx="80.5" cy="15.5" r="2.3" fill="#ffffff" />
                  <path
                    d="M88 18.5 Q95 17 103 18.5"
                    stroke="#ffffff"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                  />

                  {/* Gift-Tossing Arm */}
                  <g className="xmas-sleigh-toss">
                    <path
                      d="M90 32 C83 25, 77 20, 72 15"
                      stroke="url(#sleighBody3d)"
                      strokeWidth="4.5"
                      strokeLinecap="round"
                    />
                    <circle cx="72" cy="15" r="2.6" fill="#ffffff" />
                    <rect
                      x="65"
                      y="9"
                      width="8"
                      height="8"
                      rx="1.6"
                      fill="url(#sleighGold3d)"
                      stroke="#dc2626"
                      strokeWidth="0.9"
                    />
                  </g>
                </g>

                {/* Graceful Leaping Reindeer 1 */}
                <g transform="translate(178, 12)">
                  {/* Leaping Silhouette Body */}
                  <path
                    d="M8 29 C14 23, 25 22, 34 24 C39 20, 42 13, 45 10 L51 12 C52 14, 49 16, 46 16 C44 21, 42 27, 37 31 C28 33, 18 33, 10 31 Z"
                    fill="url(#reindeerLeap3d)"
                  />
                  {/* Tail */}
                  <path
                    d="M9 28 Q4 26 5 23"
                    stroke="#d97706"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  {/* Extended Galloping Legs */}
                  <path
                    d="M37 29 Q47 33 52 29 M34 30 Q42 38 46 37 M15 31 Q8 36 3 34 M19 31 Q14 39 9 39"
                    stroke="#78350f"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                  {/* Golden Bell Collar */}
                  <path
                    d="M37 21 L43 24"
                    stroke="url(#sleighGold3d)"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <circle cx="42" cy="25" r="1.7" fill="#fde047" />
                  {/* Sweeping Antlers */}
                  <path
                    d="M44 10 C42 5, 38 2, 35 1 M42 6 L44 2 M45 9 C46 5, 49 2, 51 1"
                    stroke="url(#sleighGold3d)"
                    strokeWidth="1.3"
                    strokeLinecap="round"
                  />
                </g>

                {/* Graceful Leaping Lead Reindeer (Rudolph) */}
                <g transform="translate(238, 9)">
                  <path
                    d="M8 29 C14 23, 25 22, 34 24 C39 20, 42 13, 45 10 L52 12 C53 14, 50 16, 46 16 C44 21, 42 27, 37 31 C28 33, 18 33, 10 31 Z"
                    fill="url(#reindeerLeap3d)"
                  />
                  <path
                    d="M9 28 Q4 26 5 23"
                    stroke="#d97706"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <path
                    d="M37 29 Q47 33 53 29 M34 30 Q42 38 46 37 M15 31 Q8 36 3 34 M19 31 Q14 39 9 39"
                    stroke="#78350f"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                  <path
                    d="M37 21 L43 24"
                    stroke="url(#sleighGold3d)"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <circle cx="42" cy="25" r="1.7" fill="#fde047" />
                  {/* Glowing Red Rudolph Nose */}
                  <circle
                    cx="53"
                    cy="12.5"
                    r="5"
                    fill="rgba(239, 68, 68, 0.35)"
                  />
                  <circle cx="53" cy="12.5" r="2.4" fill="url(#rudolphNose3d)" />
                  {/* Sweeping Antlers */}
                  <path
                    d="M44 10 C42 5, 38 2, 35 1 M42 6 L44 2 M45 9 C46 5, 49 2, 51 1"
                    stroke="url(#sleighGold3d)"
                    strokeWidth="1.3"
                    strokeLinecap="round"
                  />
                </g>
              </svg>
            </div>
          )}

          {/* 3b. Continuous Larger Gifts Thrown from Flying Santa's Sleigh */}
          {!reducedMotion && (
            <>
              {THROWN_GIFTS.map((gift, idx) => (
                <div
                  key={idx}
                  className="pointer-events-none absolute left-0 top-0 xmas-gift-continuous"
                  style={
                    {
                      "--gift-x": gift.x,
                      "--gift-drift": gift.drift,
                      animationDelay: gift.delay,
                    } as React.CSSProperties
                  }
                >
                  <svg
                    width="48"
                    height="58"
                    viewBox="0 0 40 48"
                    fill="none"
                    className="h-11 w-auto sm:h-14 md:h-16 drop-shadow-[0_6px_12px_rgba(0,0,0,0.28)]"
                  >
                    {/* Sparkling Trail Dots */}
                    <circle
                      cx="20"
                      cy="3"
                      r="2"
                      fill="#fde047"
                      opacity="0.9"
                    />
                    <circle
                      cx="14"
                      cy="8"
                      r="1.4"
                      fill="#ffffff"
                      opacity="0.78"
                    />
                    <circle
                      cx="26"
                      cy="7"
                      r="1.3"
                      fill="#fde047"
                      opacity="0.75"
                    />
                    {/* Gift Bow Loops & Knot */}
                    <path
                      d="M20 16 C12 7, 6 12, 13.5 16 Z"
                      fill={gift.theme.ribbon}
                    />
                    <path
                      d="M20 16 C28 7, 34 12, 26.5 16 Z"
                      fill={gift.theme.ribbon}
                    />
                    <circle
                      cx="20"
                      cy="15.5"
                      r="2.6"
                      fill={gift.theme.ribbon}
                    />
                    {/* Gift Box Body */}
                    <rect
                      x="6"
                      y="20"
                      width="28"
                      height="24"
                      rx="3.5"
                      fill={gift.theme.box}
                    />
                    {/* Gloss Highlight */}
                    <rect
                      x="8.5"
                      y="22.5"
                      width="5"
                      height="19"
                      rx="2"
                      fill="rgba(255,255,255,0.16)"
                    />
                    {/* Gift Box Lid */}
                    <rect
                      x="4"
                      y="16"
                      width="32"
                      height="6.5"
                      rx="2.2"
                      fill={gift.theme.lid}
                    />
                    {/* Vertical & Horizontal Ribbons */}
                    <rect
                      x="17.5"
                      y="16"
                      width="5"
                      height="28"
                      fill={gift.theme.ribbon}
                    />
                    <rect
                      x="6"
                      y="29.5"
                      width="28"
                      height="4.4"
                      fill={gift.theme.ribbon}
                    />
                  </svg>
                </div>
              ))}
            </>
          )}

          {/* 4. Bottom-Left Decorated Christmas Tree + 3D Santa */}
          <div className="pointer-events-none absolute bottom-0 left-1 flex items-end sm:left-3">
            {/* Realistic Textured Fir Christmas Tree SVG with Swooping Garlands, Lights, Baubles & Wrapped Gifts */}
            <svg
              viewBox="0 0 200 280"
              className="h-[144px] w-auto sm:h-[188px] md:h-[214px] drop-shadow-[0_10px_20px_rgba(0,0,0,0.3)]"
            >
              <defs>
                {/* Faceted 3D Brushed Gold Star */}
                <linearGradient id="treeStarLight" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#fef9c3" />
                  <stop offset="50%" stopColor="#f5c451" />
                  <stop offset="100%" stopColor="#b45309" />
                </linearGradient>
                <linearGradient id="treeStarDark" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#d97706" />
                  <stop offset="100%" stopColor="#78350f" />
                </linearGradient>

                {/* Deep Natural Fir Foliage Shades */}
                <linearGradient id="firDeep" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#093d29" />
                  <stop offset="100%" stopColor="#042418" />
                </linearGradient>
                <linearGradient id="firMid" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#146344" />
                  <stop offset="100%" stopColor="#083b27" />
                </linearGradient>
                <linearGradient id="firBright" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#1d7d57" />
                  <stop offset="100%" stopColor="#0b4a31" />
                </linearGradient>

                {/* Tree Trunk */}
                <linearGradient id="treeTrunk" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#5c3a21" />
                  <stop offset="45%" stopColor="#8b5e3c" />
                  <stop offset="100%" stopColor="#4a2e19" />
                </linearGradient>

                {/* 3D Glossy Crimson & Gold Baubles */}
                <radialGradient id="baubleRed3d" cx="35%" cy="28%" r="68%">
                  <stop offset="0%" stopColor="#f87171" />
                  <stop offset="42%" stopColor="#b91c1c" />
                  <stop offset="85%" stopColor="#7f1d1d" />
                  <stop offset="100%" stopColor="#450a0a" />
                </radialGradient>
                <radialGradient id="baubleGold3d" cx="35%" cy="28%" r="68%">
                  <stop offset="0%" stopColor="#fef9c3" />
                  <stop offset="45%" stopColor="#eab308" />
                  <stop offset="85%" stopColor="#a16207" />
                  <stop offset="100%" stopColor="#713f12" />
                </radialGradient>

                {/* Warm Fairy Bulb Glow */}
                <radialGradient id="treeBulbGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="35%" stopColor="#fef08a" stopOpacity="0.92" />
                  <stop offset="100%" stopColor="#fde047" stopOpacity="0" />
                </radialGradient>

                {/* Base Gift Box Gradients */}
                <linearGradient id="baseGiftRed" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#ef4444" />
                  <stop offset="55%" stopColor="#9f1239" />
                  <stop offset="100%" stopColor="#5b091f" />
                </linearGradient>
                <linearGradient id="baseGiftGreen" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#147e54" />
                  <stop offset="55%" stopColor="#064e3b" />
                  <stop offset="100%" stopColor="#022c22" />
                </linearGradient>
                <linearGradient id="baseGiftRibbon" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#fef08a" />
                  <stop offset="55%" stopColor="#eab308" />
                  <stop offset="100%" stopColor="#a16207" />
                </linearGradient>
              </defs>

              {/* Soft Ground Contact Shadow */}
              <ellipse
                cx="100"
                cy="270"
                rx="92"
                ry="8"
                fill="rgba(2, 44, 34, 0.34)"
              />

              {/* Tree Trunk */}
              <rect
                x="91"
                y="224"
                width="18"
                height="44"
                rx="3"
                fill="url(#treeTrunk)"
              />

              {/* Layer 1 (Deepest Back Pine Silhouette with Feathered Needles) */}
              <path
                d="M100 32 L111 49 L106 50 L121 68 L115 70 L134 94 L126 96 L150 124 L141 127 L166 159 L156 162 L182 197 L171 200 L191 236 L174 242 L156 239 L139 246 L118 242 L100 248 L82 242 L61 246 L44 239 L26 242 L9 236 L29 200 L18 197 L44 162 L34 159 L59 127 L50 124 L74 96 L66 94 L85 70 L79 68 L94 50 L89 49 Z"
                fill="url(#firDeep)"
              />

              {/* Layer 2 (Mid Jagged Fir Foliage Sprays) */}
              <path
                d="M100 37 L109 53 L103 55 L118 75 L110 77 L130 101 L120 104 L144 132 L132 135 L159 167 L146 170 L174 205 L161 208 L181 234 L164 238 L145 232 L127 240 L108 234 L100 241 L92 234 L73 240 L55 232 L36 238 L19 234 L39 208 L26 205 L54 170 L41 167 L68 135 L56 132 L80 104 L70 101 L90 77 L82 75 L97 55 L91 53 Z"
                fill="url(#firMid)"
              />

              {/* Layer 3 (Bright Front Pine Needle Tufts & Inner Depth) */}
              <path
                d="M100 44 L108 59 L101 60 L114 81 L105 83 L124 108 L113 111 L136 139 L123 142 L149 175 L134 178 L160 212 L143 215 L159 232 L136 229 L117 236 L100 230 L83 236 L64 229 L41 232 L57 215 L40 212 L66 178 L51 175 L77 142 L64 139 L87 111 L76 108 L95 83 L86 81 L99 60 L92 59 Z"
                fill="url(#firBright)"
              />

              {/* Fine Pine Needle Sprays Along Edges */}
              <g
                stroke="#1d7d57"
                strokeWidth="1.2"
                strokeLinecap="round"
                opacity="0.72"
              >
                <path d="M84 64 L74 68 M116 64 L126 68" />
                <path d="M71 92 L58 98 M129 92 L142 98" />
                <path d="M56 123 L42 130 M144 123 L158 130" />
                <path d="M43 158 L27 166 M157 158 L173 166" />
                <path d="M29 196 L14 205 M171 196 L186 205" />
                <path d="M20 228 L8 238 M180 228 L192 238" />
              </g>

              {/* 6 Swooping Warm-Gold Garland Strands */}
              <g
                fill="none"
                stroke="#f5c451"
                strokeWidth="2.1"
                strokeLinecap="round"
                opacity="0.92"
              >
                <path d="M85 55 Q100 68 115 55" />
                <path d="M72 82 Q100 101 128 82" />
                <path d="M60 110 Q100 134 140 110" />
                <path d="M47 142 Q100 169 153 142" />
                <path d="M35 175 Q100 206 165 175" />
                <path d="M23 208 Q100 242 177 208" />
              </g>

              {/* Glowing Fairy Light Bulbs Draped Along Garlands */}
              {TREE_GARLAND_LIGHTS.map((bulb, index) => (
                <g
                  key={index}
                  className={!reducedMotion ? bulb.cls : ""}
                  style={{ transformOrigin: `${bulb.cx}px ${bulb.cy}px` }}
                >
                  <circle
                    cx={bulb.cx}
                    cy={bulb.cy}
                    r="5.5"
                    fill="url(#treeBulbGlow)"
                  />
                  <circle cx={bulb.cx} cy={bulb.cy} r="2.1" fill="#fffbeb" />
                </g>
              ))}

              {/* Hanging 3D Crimson & Gold Bauble Ornaments */}
              {TREE_ORNAMENTS.map((ornament, index) => (
                <g key={index}>
                  <line
                    x1={ornament.cx}
                    y1={ornament.hangTop}
                    x2={ornament.cx}
                    y2={ornament.cy - ornament.r}
                    stroke="#f5c451"
                    strokeWidth="0.9"
                    opacity="0.85"
                  />
                  <rect
                    x={ornament.cx - 1.5}
                    y={ornament.cy - ornament.r - 1.6}
                    width="3"
                    height="2"
                    rx="0.6"
                    fill="#f5c451"
                  />
                  <circle
                    cx={ornament.cx}
                    cy={ornament.cy}
                    r={ornament.r}
                    fill={
                      ornament.variant === "red"
                        ? "url(#baubleRed3d)"
                        : "url(#baubleGold3d)"
                    }
                  />
                  <ellipse
                    cx={ornament.cx - ornament.r * 0.3}
                    cy={ornament.cy - ornament.r * 0.3}
                    rx={ornament.r * 0.28}
                    ry={ornament.r * 0.18}
                    fill="rgba(255,255,255,0.55)"
                  />
                </g>
              ))}

              {/* Faceted 3D Brushed-Gold Top Star */}
              <g className={!reducedMotion ? "xmas-star-pulse" : ""}>
                <circle
                  cx="100"
                  cy="21"
                  r="17"
                  fill="rgba(253, 224, 71, 0.22)"
                />
                {/* Star Main Shape */}
                <polygon
                  points="100,4 104.5,14.5 116,15.5 107.2,23 110,34 100,28 90,34 92.8,23 84,15.5 95.5,14.5"
                  fill="url(#treeStarLight)"
                  stroke="#fef3c7"
                  strokeWidth="0.8"
                />
                {/* Faceted 3D Star Shadow Planes */}
                <polygon
                  points="100,4 100,20 104.5,14.5"
                  fill="url(#treeStarDark)"
                  opacity="0.45"
                />
                <polygon
                  points="116,15.5 100,20 107.2,23"
                  fill="url(#treeStarDark)"
                  opacity="0.55"
                />
                <polygon
                  points="110,34 100,20 100,28"
                  fill="url(#treeStarDark)"
                  opacity="0.65"
                />
                <polygon
                  points="90,34 100,20 92.8,23"
                  fill="url(#treeStarDark)"
                  opacity="0.4"
                />
              </g>

              {/* Wrapped Crimson & Forest-Green Gift Boxes Around Base */}
              {/* Left Pair */}
              <g>
                {/* Large Crimson Left Box */}
                <path
                  d="M20 245 C14 237, 8 240, 15 245 Z"
                  fill="none"
                  stroke="url(#baseGiftRibbon)"
                  strokeWidth="2.2"
                />
                <path
                  d="M20 245 C26 237, 32 240, 25 245 Z"
                  fill="none"
                  stroke="url(#baseGiftRibbon)"
                  strokeWidth="2.2"
                />
                <rect
                  x="4"
                  y="248"
                  width="32"
                  height="22"
                  rx="2"
                  fill="url(#baseGiftRed)"
                />
                <rect
                  x="2"
                  y="244"
                  width="36"
                  height="5.5"
                  rx="1.5"
                  fill="#b91c1c"
                />
                <rect
                  x="17.5"
                  y="244"
                  width="5"
                  height="26"
                  fill="url(#baseGiftRibbon)"
                />

                {/* Smaller Forest-Green Front-Left Box */}
                <path
                  d="M44 252 C39 245, 34 248, 40 252 Z"
                  fill="none"
                  stroke="url(#baseGiftRibbon)"
                  strokeWidth="2"
                />
                <path
                  d="M44 252 C49 245, 54 248, 48 252 Z"
                  fill="none"
                  stroke="url(#baseGiftRibbon)"
                  strokeWidth="2"
                />
                <rect
                  x="30"
                  y="255"
                  width="28"
                  height="17"
                  rx="2"
                  fill="url(#baseGiftGreen)"
                />
                <rect
                  x="28"
                  y="251.5"
                  width="32"
                  height="5"
                  rx="1.4"
                  fill="#0b5137"
                />
                <rect
                  x="41.8"
                  y="251.5"
                  width="4.4"
                  height="20.5"
                  fill="url(#baseGiftRibbon)"
                />
              </g>

              {/* Right Pair */}
              <g>
                {/* Large Crimson Right Box */}
                <path
                  d="M152 243 C145 234, 138 238, 146 243 Z"
                  fill="none"
                  stroke="url(#baseGiftRibbon)"
                  strokeWidth="2.4"
                />
                <path
                  d="M152 243 C159 234, 166 238, 158 243 Z"
                  fill="none"
                  stroke="url(#baseGiftRibbon)"
                  strokeWidth="2.4"
                />
                <rect
                  x="133"
                  y="246"
                  width="38"
                  height="24"
                  rx="2"
                  fill="url(#baseGiftRed)"
                />
                <rect
                  x="130.5"
                  y="242"
                  width="43"
                  height="6"
                  rx="1.5"
                  fill="#b91c1c"
                />
                <rect
                  x="149"
                  y="242"
                  width="6"
                  height="28"
                  fill="url(#baseGiftRibbon)"
                />

                {/* Smaller Forest-Green Front-Right Box */}
                <path
                  d="M179 252 C174 245, 169 248, 175 252 Z"
                  fill="none"
                  stroke="url(#baseGiftRibbon)"
                  strokeWidth="2"
                />
                <path
                  d="M179 252 C184 245, 189 248, 183 252 Z"
                  fill="none"
                  stroke="url(#baseGiftRibbon)"
                  strokeWidth="2"
                />
                <rect
                  x="166"
                  y="255"
                  width="26"
                  height="17"
                  rx="2"
                  fill="url(#baseGiftGreen)"
                />
                <rect
                  x="164.5"
                  y="251.5"
                  width="29"
                  height="5"
                  rx="1.4"
                  fill="#0b5137"
                />
                <rect
                  x="176.8"
                  y="251.5"
                  width="4.4"
                  height="20.5"
                  fill="url(#baseGiftRibbon)"
                />
              </g>
            </svg>

            {/* 3D Santa Claus Cutout Image */}
            <Image
              src="/images/christmas-santa.png"
              alt=""
              width={160}
              height={160}
              unoptimized
              priority
              className={`-ml-7 h-[106px] w-[106px] shrink-0 object-contain object-bottom drop-shadow-[0_10px_20px_rgba(0,0,0,0.32)] sm:-ml-9 sm:h-[138px] sm:w-[138px] md:h-[156px] md:w-[156px] ${
                !reducedMotion ? "xmas-santa-bob" : ""
              }`}
            />
          </div>
        </>
      )}

      {/* 5. Small Subtle Floating Holiday Toggle Button (Bottom-Right) */}
      <button
        type="button"
        onClick={handleToggleFestive}
        aria-pressed={festiveEnabled}
        aria-label={
          festiveEnabled
            ? "Turn off Christmas festive effects"
            : "Turn on Christmas festive effects"
        }
        title={
          festiveEnabled
            ? "Turn off festive theme"
            : "Turn on festive theme"
        }
        className="pointer-events-auto fixed bottom-4 right-4 z-[1060] inline-flex items-center gap-1.5 rounded-full border border-[#C9A45C]/55 bg-[#043927]/92 px-3 py-1.5 text-[11px] font-semibold tracking-wide text-white shadow-lg backdrop-blur-sm transition hover:border-[#C9A45C] hover:bg-[#043927] sm:bottom-5 sm:right-5"
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke={festiveEnabled ? "#fde047" : "#C9A45C"}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93L4.93 19.07" />
        </svg>
        <span>{festiveEnabled ? "Festive: On" : "Festive: Off"}</span>
      </button>
    </div>
  );
}
