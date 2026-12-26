import { ArrowDown, Camera, Sparkles } from "lucide-react";

export default function GalleryHero() {
  return (
    <section className="relative overflow-hidden bg-[#043927] px-6 pb-20 pt-28 text-white md:px-12 md:pb-24 md:pt-32 lg:px-20">
      {/* Subtle Architectural Blueprint Grid + Warm Radial Lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(201,164,92,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(201,164,92,0.18) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-10 h-96 w-96 rounded-full bg-[#C9A45C]/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 bottom-0 h-80 w-80 rounded-full bg-emerald-400/10 blur-3xl"
      />

      <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-12 lg:grid-cols-[1.08fr_0.92fr]">
        {/* Left Editorial Content */}
        <div>
          <div className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-[#C9A45C]/40 bg-white/5 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.25em] text-[#e5c988] backdrop-blur-xs">
            <Sparkles size={13} className="text-[#C9A45C]" />
            HR Realty Visual Archive
          </div>

          <p className="mb-3 text-xs uppercase tracking-[0.35em] text-white/65 md:text-sm">
            Moments • Milestones • Masterplans
          </p>

          <h1 className="max-w-3xl text-5xl font-light leading-[1.08] tracking-tight md:text-6xl lg:text-7xl">
            Our World,
            <br />
            <span className="font-semibold text-[#C9A45C]">
              Crafted in Focus.
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-8 text-white/75 md:text-lg">
            Step inside the ground reality of Dholera SIR—from aerial corridor
            progress and investor summits to verified plotted inspections and
            cinematic site walkthroughs.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <a
              href="#gallery-section"
              className="inline-flex items-center gap-3 rounded-full border border-[#C9A45C] bg-[#C9A45C] px-7 py-3.5 text-xs font-bold uppercase tracking-wider text-[#043927] shadow-lg transition-all duration-300 hover:bg-transparent hover:text-white"
            >
              Explore Gallery
              <ArrowDown size={16} />
            </a>

            <div className="flex items-center gap-3 rounded-full border border-white/15 bg-white/5 px-5 py-3 text-xs text-white/80 backdrop-blur-xs">
              <Camera size={15} className="text-[#C9A45C]" />
              <span>Photos • Walkthroughs • Events</span>
            </div>
          </div>
        </div>

        {/* Right Staggered Editorial Collage Showcase */}
        <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
          <div className="grid grid-cols-12 gap-3.5 sm:gap-4">
            {/* Primary Tall Architectural Frame */}
            <div className="col-span-7 translate-y-2 overflow-hidden rounded-2xl border border-[#C9A45C]/45 bg-[#02251c] p-1.5 shadow-2xl">
              <div className="relative aspect-[4/5] overflow-hidden rounded-xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1000"
                  alt="Dholera Smart City Skyline"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#021d15]/85 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3 right-3">
                  <span className="inline-block rounded-full bg-[#C9A45C] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#043927]">
                    Smart City
                  </span>
                  <p className="mt-1.5 text-xs font-semibold text-white">
                    Dholera Activation Corridor
                  </p>
                </div>
              </div>
            </div>

            {/* Right Stacked Two Frames */}
            <div className="col-span-5 flex flex-col gap-3.5 sm:gap-4">
              <div className="-translate-y-2 overflow-hidden rounded-2xl border border-white/15 bg-[#02251c] p-1.5 shadow-xl">
                <div className="relative aspect-[4/3] overflow-hidden rounded-xl">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=800"
                    alt="HR Realty Investor Conclave"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#021d15]/80 via-transparent to-transparent" />
                  <p className="absolute bottom-2.5 left-2.5 right-2.5 text-[11px] font-semibold text-white">
                    Investor Summits
                  </p>
                </div>
              </div>

              <div className="overflow-hidden rounded-2xl border border-white/15 bg-[#02251c] p-1.5 shadow-xl">
                <div className="relative aspect-[4/3] overflow-hidden rounded-xl">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800"
                    alt="On-Ground Site Inspection"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#021d15]/80 via-transparent to-transparent" />
                  <p className="absolute bottom-2.5 left-2.5 right-2.5 text-[11px] font-semibold text-white">
                    Verified Site Visits
                  </p>
                </div>
              </div>

              {/* Accent Signature Tag */}
              <div className="rounded-2xl border border-[#C9A45C]/30 bg-white/5 px-4 py-3 backdrop-blur-xs">
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#C9A45C]">
                  Dholera SIR
                </p>
                <p className="mt-0.5 text-xs text-white/80">
                  From Vision to Valuable Assets
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
