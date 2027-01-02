"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import {
  ensureGsapPlugins,
  gsap,
  prefersReducedMotion,
} from "@/lib/gsap-interactions";

export default function GsapScrollBar() {
  const barRef = useRef<HTMLDivElement | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (pathname?.startsWith("/admin")) return;
    if (prefersReducedMotion()) return;

    ensureGsapPlugins();
    const bar = barRef.current;
    if (!bar) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        bar,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: "none",
          scrollTrigger: {
            trigger: document.documentElement,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.15,
          },
        }
      );
    });

    return () => ctx.revert();
  }, [pathname]);

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 right-0 top-0 z-[1015] h-[2.5px] overflow-hidden bg-transparent"
    >
      <div
        ref={barRef}
        style={{ transform: "scaleX(0)" }}
        className="h-full w-full origin-left bg-gradient-to-r from-[#C9A45C] via-[#fde047] to-[#C9A45C] shadow-[0_0_10px_rgba(253,224,71,0.7)]"
      />
    </div>
  );
}
