"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let registered = false;

export function ensureGsapPlugins(): void {
  if (typeof window === "undefined") return;
  if (!registered) {
    gsap.registerPlugin(ScrollTrigger);
    registered = true;
  }
}

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function isFinePointer(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(pointer: fine)").matches;
}

/**
 * Attaches a subtle magnetic cursor pull to CTA buttons/links on desktop pointers.
 */
export function attachMagneticButton(
  el: HTMLElement | null,
  strength = 0.25
): () => void {
  if (!el || prefersReducedMotion() || !isFinePointer()) {
    return () => {};
  }

  const xTo = gsap.quickTo(el, "x", {
    duration: 0.45,
    ease: "power3.out",
  });
  const yTo = gsap.quickTo(el, "y", {
    duration: 0.45,
    ease: "power3.out",
  });

  const handleMove = (event: MouseEvent) => {
    const rect = el.getBoundingClientRect();
    const relX = event.clientX - (rect.left + rect.width / 2);
    const relY = event.clientY - (rect.top + rect.height / 2);
    xTo(relX * strength);
    yTo(relY * strength);
  };

  const handleLeave = () => {
    gsap.to(el, {
      x: 0,
      y: 0,
      duration: 0.55,
      ease: "elastic.out(1, 0.45)",
    });
  };

  el.addEventListener("mousemove", handleMove);
  el.addEventListener("mouseleave", handleLeave);

  return () => {
    el.removeEventListener("mousemove", handleMove);
    el.removeEventListener("mouseleave", handleLeave);
    gsap.set(el, { clearProps: "x,y" });
  };
}

/**
 * Attaches a smooth 3D perspective tilt on hover for feature/stat cards.
 */
export function attachTiltCard(
  el: HTMLElement | null,
  maxTilt = 4.5
): () => void {
  if (!el || prefersReducedMotion() || !isFinePointer()) {
    return () => {};
  }

  gsap.set(el, { transformPerspective: 900, transformStyle: "preserve-3d" });

  const rxTo = gsap.quickTo(el, "rotateX", {
    duration: 0.4,
    ease: "power2.out",
  });
  const ryTo = gsap.quickTo(el, "rotateY", {
    duration: 0.4,
    ease: "power2.out",
  });

  const handleMove = (event: MouseEvent) => {
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const normX = (event.clientX - rect.left) / rect.width - 0.5;
    const normY = (event.clientY - rect.top) / rect.height - 0.5;
    rxTo(-normY * maxTilt * 2);
    ryTo(normX * maxTilt * 2);
  };

  const handleLeave = () => {
    rxTo(0);
    ryTo(0);
  };

  el.addEventListener("mousemove", handleMove);
  el.addEventListener("mouseleave", handleLeave);

  return () => {
    el.removeEventListener("mousemove", handleMove);
    el.removeEventListener("mouseleave", handleLeave);
    gsap.set(el, { clearProps: "transform" });
  };
}

export { gsap, ScrollTrigger };
