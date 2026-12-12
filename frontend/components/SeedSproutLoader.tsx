"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Cinzel } from "next/font/google";
import { usePathname } from "next/navigation";

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

interface SeedSproutBarProps {
  progress: number;
  label?: string;
}

function getGrowthStageText(progress: number): string {
  if (progress < 30) return "Planting the seed...";
  if (progress < 60) return "Taking root...";
  if (progress < 90) return "Sprouting...";
  return "Ready";
}

/**
 * Full-screen animated seed-to-sprout SVG + horizontal progress bar.
 * Grows from a planted seed into a full green sprout as `progress` goes 0 -> 100.
 */
export function SeedSproutBar({
  progress,
  label,
}: SeedSproutBarProps) {
  const clamped = Math.max(0, Math.min(100, progress));

  // Growth stages mapped smoothly from progress (0..100)
  const stemProgress = Math.max(0, Math.min(1, (clamped - 10) / 55));
  const leftLeafScale = Math.max(0, Math.min(1, (clamped - 38) / 30));
  const rightLeafScale = Math.max(0, Math.min(1, (clamped - 52) / 30));
  const budScale = Math.max(0, Math.min(1, (clamped - 75) / 25));

  const stageText = label || getGrowthStageText(clamped);

  return (
    <div
      className={`${cinzel.className} relative flex w-full max-w-md flex-col items-center px-6 text-center`}
    >
      {/* Decorative Glow */}
      <div className="pointer-events-none absolute -top-12 h-44 w-44 rounded-full bg-[#C9A45C]/15 blur-3xl" />

      {/* Large Animated Seed-to-Sprout Illustration */}
      <div className="relative mb-6 flex h-32 w-32 items-center justify-center rounded-full border border-[#C9A45C]/30 bg-white/5 shadow-2xl backdrop-blur-sm">
        <svg
          width="88"
          height="88"
          viewBox="0 0 48 48"
          fill="none"
          aria-hidden="true"
        >
          {/* Soil mound */}
          <path
            d="M8 40C14 36.2 34 36.2 40 40"
            stroke="#C9A45C"
            strokeWidth="2.8"
            strokeLinecap="round"
            opacity="0.85"
          />
          <path
            d="M12 42.5C18 40.2 30 40.2 36 42.5"
            stroke="#C9A45C"
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity="0.4"
          />

          {/* Seed */}
          <ellipse
            cx="24"
            cy="37"
            rx="4.6"
            ry="3"
            fill="#C9A45C"
            stroke="#FFFFFF"
            strokeWidth="1.2"
          />

          {/* Growing stem */}
          <path
            d="M24 34.5C24 27.5 24 20 24 14"
            stroke="#6EE7B7"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeDasharray="22"
            strokeDashoffset={22 * (1 - stemProgress)}
            style={{ transition: "stroke-dashoffset 150ms ease-out" }}
          />

          {/* Left leaf */}
          <g
            style={{
              transform: `scale(${leftLeafScale})`,
              transformOrigin: "24px 24px",
              transition: "transform 240ms cubic-bezier(0.34, 1.56, 0.64, 1)",
            }}
          >
            <path
              d="M24 24C17.5 24 12.5 19.8 11.8 14.8C16.8 14 22.2 17.2 24 24Z"
              fill="#34D399"
              stroke="#FFFFFF"
              strokeWidth="1.1"
              strokeLinejoin="round"
            />
          </g>

          {/* Right leaf */}
          <g
            style={{
              transform: `scale(${rightLeafScale})`,
              transformOrigin: "24px 19.5px",
              transition: "transform 240ms cubic-bezier(0.34, 1.56, 0.64, 1)",
            }}
          >
            <path
              d="M24 19.5C30.5 19.5 35.5 15.3 36.2 10.3C31.2 9.5 25.8 12.7 24 19.5Z"
              fill="#10B981"
              stroke="#FFFFFF"
              strokeWidth="1.1"
              strokeLinejoin="round"
            />
          </g>

          {/* Golden top sprout bud */}
          <g
            style={{
              transform: `scale(${budScale})`,
              transformOrigin: "24px 13px",
              transition: "transform 240ms cubic-bezier(0.34, 1.56, 0.64, 1)",
            }}
          >
            <circle cx="24" cy="10.5" r="3.4" fill="#C9A45C" />
            <circle cx="24" cy="10.5" r="5.5" stroke="#C9A45C" strokeWidth="1" opacity="0.45" />
          </g>
        </svg>
      </div>

      {/* Brand Heading */}
      <p className="text-xl font-semibold uppercase tracking-[0.28em] ">
        HR Realty International
      </p>

      {/* Progress Bar Track */}
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(clamped)}
        aria-label={stageText}
        className="mt-5 h-2.5 w-full overflow-hidden rounded-full bg-white/15 p-0.5"
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#C9A45C] via-[#34D399] to-[#C9A45C] transition-[width] duration-150 ease-out"
          style={{ width: `${clamped}%` }}
        />
      </div>

      {/* Stage Label + Percentage */}
      <div className="mt-3 flex w-full items-center justify-between text-xs font-medium text-white/80">
        <span>{stageText}</span>
        <span className="tabular-nums font-semibold text-[#C9A45C]">
          {Math.round(clamped)}%
        </span>
      </div>
    </div>
  );
}

/**
 * Full-screen route & page-load seed sprout loading overlay mounted in RootLayout.
 */
export default function SeedSproutLoader() {
  const pathname = usePathname();

  const [visible, setVisible] = useState(true);
  const [fadingOut, setFadingOut] = useState(false);
  const [progress, setProgress] = useState(14);

  const isFirstMount = useRef(true);
  const timerRef = useRef<number | null>(null);
  const hideTimerRef = useRef<number | null>(null);

  const clearTimers = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  }, []);

  const finishAndHide = useCallback(() => {
    setFadingOut(true);
    hideTimerRef.current = window.setTimeout(() => {
      setVisible(false);
      setFadingOut(false);
    }, 320);
  }, []);

  const startLoadingCycle = useCallback(
    (completeImmediately: boolean) => {
      clearTimers();
      setFadingOut(false);
      setVisible(true);
      setProgress(14);

      if (completeImmediately) {
        let current = 14;
        timerRef.current = window.setInterval(() => {
          current = Math.min(100, current + 14);
          setProgress(current);
          if (current >= 100) {
            if (timerRef.current !== null) {
              window.clearInterval(timerRef.current);
              timerRef.current = null;
            }
            hideTimerRef.current = window.setTimeout(() => {
              finishAndHide();
            }, 220);
          }
        }, 65);
        return;
      }

      timerRef.current = window.setInterval(() => {
        setProgress((prev) => {
          if (prev >= 88) return prev;
          const step = prev < 50 ? 10 : prev < 75 ? 5 : 2;
          return Math.min(88, prev + step);
        });
      }, 110);
    },
    [clearTimers, finishAndHide]
  );

  // Initial page load animation + route change completion
  useEffect(() => {
    const startTimeout = window.setTimeout(() => {
      if (isFirstMount.current) {
        isFirstMount.current = false;
        startLoadingCycle(true);
        return;
      }

      clearTimers();
      setProgress(100);
      hideTimerRef.current = window.setTimeout(() => {
        finishAndHide();
      }, 220);
    }, 0);

    return () => {
      window.clearTimeout(startTimeout);
      clearTimers();
    };
  }, [pathname, startLoadingCycle, clearTimers, finishAndHide]);

  // Intercept internal link clicks to start the full-screen loading bar immediately
  useEffect(() => {
    function handleDocumentClick(event: MouseEvent) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target as HTMLElement | null;
      const anchor = target?.closest("a");
      if (!anchor) return;

      const href = anchor.getAttribute("href");
      if (
        !href ||
        href.startsWith("#") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:") ||
        anchor.target === "_blank" ||
        anchor.hasAttribute("download")
      ) {
        return;
      }

      try {
        const url = new URL(anchor.href, window.location.origin);
        if (url.origin !== window.location.origin) return;
        if (url.pathname === pathname && url.search === window.location.search) {
          return;
        }
        startLoadingCycle(false);
      } catch {
        // Ignore invalid URLs
      }
    }

    document.addEventListener("click", handleDocumentClick, true);
    return () => {
      document.removeEventListener("click", handleDocumentClick, true);
    };
  }, [pathname, startLoadingCycle]);

  if (!visible) return null;

  return (
    <div
      className={`fixed inset-0 z-[1300] flex items-center justify-center bg-[#043927] text-white transition-opacity duration-300 ${fadingOut ? "pointer-events-none opacity-0" : "opacity-100"
        }`}
    >
      <SeedSproutBar progress={progress} />
    </div>
  );
}
