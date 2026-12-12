"use client";

import { useEffect, useState } from "react";
import { SeedSproutBar } from "@/components/SeedSproutLoader";

export default function Loading() {
  const [progress, setProgress] = useState(18);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setProgress((prev) => (prev >= 92 ? 18 : prev + 8));
    }, 180);

    return () => window.clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 z-[1300] flex min-h-screen items-center justify-center bg-[#043927] text-white">
      <SeedSproutBar progress={progress} />
    </div>
  );
}
