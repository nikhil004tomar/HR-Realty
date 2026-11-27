export default function GalleryIntro() {
  return (
    <section className="mx-auto max-w-7xl px-6 py-20 md:px-12 lg:px-20">
      <div className="grid gap-12 md:grid-cols-2 md:items-end">
        <div>
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.3em] text-[#a17d37]">
            Discover Our Journey
          </p>

          <h2 className="text-4xl font-light leading-tight text-[#043927] md:text-5xl">
            Every picture tells
            <br />
            <span className="font-semibold">a story of progress.</span>
          </h2>
        </div>

        <div>
          <p className="max-w-lg text-sm leading-8 text-gray-600 md:text-base">
            From high-potential plotted ventures to transparent client
            engagements, experience the people, infrastructure, and rapid
            development behind HR Realty International.
          </p>
        </div>
      </div>

      <div className="mt-14 grid grid-cols-2 gap-4 border-y border-[#deded5] py-8 md:grid-cols-4">
        {[
          ["01", "Plotted Projects"],
          ["02", "Investor Events"],
          ["03", "Site Inspections"],
          ["04", "Video Walkthroughs"],
        ].map(([number, label]) => (
          <div key={number} className="flex items-center gap-4">
            <span className="text-2xl font-light text-[#C9A45C]">{number}</span>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#043927] md:text-sm">
              {label}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
