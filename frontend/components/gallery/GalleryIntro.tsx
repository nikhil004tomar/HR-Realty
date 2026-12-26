import { Compass, Film, Layers, Users } from "lucide-react";

const PILLARS = [
  {
    number: "01",
    label: "Plotted Projects",
    caption: "Demarcated layouts & road frontage",
    icon: Layers,
  },
  {
    number: "02",
    label: "Investor Events",
    caption: "Summits, briefings & partner meets",
    icon: Users,
  },
  {
    number: "03",
    label: "Site Inspections",
    caption: "Live ground progress & TP visits",
    icon: Compass,
  },
  {
    number: "04",
    label: "Video Walkthroughs",
    caption: "Aerial & on-site visual tours",
    icon: Film,
  },
];

export default function GalleryIntro() {
  return (
    <section className="mx-auto max-w-7xl px-6 py-16 md:px-12 md:py-20 lg:px-20">
      <div className="grid gap-10 md:grid-cols-2 md:items-end">
        <div>
          <div className="mb-3 flex items-center gap-3">
            <span className="h-px w-8 bg-[#C9A45C]" />
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#a17d37]">
              Discover Our Journey
            </p>
          </div>

          <h2 className="text-4xl font-light leading-tight text-[#043927] md:text-5xl">
            Every frame reflects{" "}
            <span className="font-semibold">real ground progress.</span>
          </h2>
        </div>

        <div>
          <p className="max-w-lg text-sm leading-8 text-gray-600 md:text-base">
            From plotted developments and active construction corridors to
            candid investor briefings, witness the infrastructure momentum
            shaping HR Realty International across Dholera SIR.
          </p>
        </div>
      </div>

      {/* Creative Story Pillars */}
      <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {PILLARS.map(({ number, label, caption, icon: Icon }) => (
          <div
            key={number}
            className="group relative overflow-hidden rounded-2xl border border-[#043927]/10 bg-white p-6 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-[#C9A45C] hover:shadow-md"
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#043927]/5 text-[#043927] transition group-hover:bg-[#043927] group-hover:text-[#C9A45C]">
                <Icon size={20} />
              </div>
              <span className="font-mono text-2xl font-light text-[#C9A45C]/80">
                {number}
              </span>
            </div>

            <h3 className="text-sm font-bold uppercase tracking-wider text-[#043927]">
              {label}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-gray-500">
              {caption}
            </p>

            <span className="absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 bg-[#C9A45C] transition-transform duration-300 group-hover:scale-x-100" />
          </div>
        ))}
      </div>
    </section>
  );
}
