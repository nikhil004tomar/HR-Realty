import { ArrowUpRight, Camera, Compass } from "lucide-react";
import Link from "next/link";

export default function GalleryCTA() {
  return (
    <section className="bg-[#f7f5ef] px-6 py-16 md:px-12 md:py-24">
      <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl border border-[#C9A45C]/35 bg-[#043927] px-6 py-16 text-center text-white shadow-[0_24px_60px_rgba(4,57,39,0.2)] sm:px-12 md:py-20">
        {/* Subtle Architectural Grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-15"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(201,164,92,0.2) 1px, transparent 1px), linear-gradient(to bottom, rgba(201,164,92,0.2) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />

        <div className="relative z-10">
          <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#C9A45C]/40 bg-[#C9A45C]/15 text-[#C9A45C]">
            <Camera size={26} />
          </div>

          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.35em] text-[#C9A45C]">
            From Vision to Valuable Assets
          </p>

          <h2 className="mx-auto max-w-3xl text-3xl font-light leading-tight md:text-5xl">
            Creating opportunities.
            <br />
            Capturing milestones.
            <br />
            <span className="font-semibold text-[#C9A45C]">
              Building the future.
            </span>
          </h2>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/projects"
              className="inline-flex items-center gap-2.5 rounded-full border border-[#C9A45C] bg-[#C9A45C] px-7 py-3.5 text-xs font-bold uppercase tracking-widest text-[#043927] transition hover:bg-transparent hover:text-white"
            >
              <Compass size={15} />
              Explore Projects
              <ArrowUpRight size={15} />
            </Link>
            <Link
              href="/bulk-land"
              className="inline-flex items-center gap-2.5 rounded-full border border-white/35 px-7 py-3.5 text-xs font-bold uppercase tracking-widest text-white transition hover:border-[#C9A45C] hover:text-[#C9A45C]"
            >
              Explore Bulk Land
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
