import { Camera, ArrowUpRight } from "lucide-react";
import Link from "next/link";

export default function GalleryCTA() {
  return (
    <section className="bg-[#043927] px-6 py-24 text-center text-white md:px-12">
      <Camera className="mx-auto mb-6 text-[#C9A45C]" size={36} />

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
          href="/#contact"
          className="inline-flex items-center gap-3 border border-[#C9A45C] bg-[#C9A45C] px-8 py-4 text-xs font-semibold uppercase tracking-widest text-[#043927] transition hover:bg-transparent hover:text-white"
        >
          Connect With Us
          <ArrowUpRight size={16} />
        </Link>
        <Link
          href="/bulk-land"
          className="inline-flex items-center gap-3 border border-white/40 px-8 py-4 text-xs font-semibold uppercase tracking-widest text-white transition hover:border-[#C9A45C] hover:text-[#C9A45C]"
        >
          Explore Bulk Land
        </Link>
      </div>
    </section>
  );
}
