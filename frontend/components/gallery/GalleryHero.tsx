import { ArrowDown } from "lucide-react";

export default function GalleryHero() {
  return (
    <section className="relative flex min-h-[550px] items-center overflow-hidden bg-[#043927] px-6 py-24 text-white md:min-h-[640px] md:px-12 lg:px-20">
      <div
        className="absolute inset-0 bg-cover bg-center opacity-30"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=2000')",
        }}
      />

      <div className="absolute inset-0 bg-gradient-to-r from-[#03251c] via-[#043927]/90 to-[#043927]/40" />

      <div className="relative z-10 mx-auto w-full max-w-7xl">
        <div className="mb-8 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.3em] text-[#d5b778]">
          <span className="h-px w-10 bg-[#C9A45C]" />
          HR Realty International
        </div>

        <p className="mb-4 text-xs uppercase tracking-[0.35em] text-white/70 md:text-sm">
          Moments • Milestones • Memories
        </p>

        <h1 className="max-w-4xl text-5xl font-light leading-[1.1] tracking-tight md:text-7xl lg:text-8xl">
          Our World,
          <br />
          <span className="font-semibold text-[#C9A45C]">In Focus.</span>
        </h1>

        <p className="mt-8 max-w-xl text-base leading-8 text-white/75 md:text-lg">
          Explore our plotted developments, investor summits, verified ground
          site visits, and infrastructure milestones across Dholera SIR.
        </p>

        <a
          href="#gallery-section"
          className="mt-10 inline-flex items-center gap-4 border border-[#C9A45C] bg-[#C9A45C] px-8 py-4 text-sm font-semibold uppercase tracking-wider text-[#043927] transition-all duration-300 hover:bg-transparent hover:text-white"
        >
          Explore Gallery
          <ArrowDown size={17} />
        </a>
      </div>

      <div className="absolute bottom-8 right-8 hidden text-right md:block">
        <p className="text-4xl font-light text-[#C9A45C]">HR</p>
        <p className="mt-1 text-[10px] uppercase tracking-[0.3em] text-white/60">
          From Vision to Valuable Assets
        </p>
      </div>
    </section>
  );
}
