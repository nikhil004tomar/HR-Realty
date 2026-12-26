import { ExternalLink, Home, MapPin, Phone } from "lucide-react";

const GUEST_HOUSE_EMBED_URL =
  "https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d4522.512021742931!2d72.48050929!3d22.89719752!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x395e91001b75225f%3A0x3527dce1a9429a84!2sRameshwar%20Paradise%20Club%20House!5e1!3m2!1sen!2sin!4v1798266420498!5m2!1sen!2sin";

export const GUEST_HOUSE_MAPS_URL =
  "https://www.google.com/maps/search/?api=1&query=22.89719752,72.48050929";

export default function GuestHouseLocation() {
  return (
    <section
      id="guest-house"
      aria-labelledby="guest-house-heading"
      className="bg-[#f7f5ef] py-16 md:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="overflow-hidden rounded-3xl border border-[#C9A45C]/30 bg-white shadow-[0_12px_40px_rgba(4,57,39,0.08)]">
          <div className="grid lg:grid-cols-[0.95fr_1.35fr]">
            {/* Left Info Panel */}
            <div className="flex flex-col justify-between bg-[#043927] p-8 text-white sm:p-10 lg:p-12">
              <div>
                <div className="mb-4 flex items-center gap-3">
                  <span className="h-px w-8 bg-[#C9A45C]" />
                  <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C9A45C]">
                    Our Guest House
                  </span>
                </div>

                <h2
                  id="guest-house-heading"
                  className="text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl"
                >
                  Visit Our{" "}
                  <span className="text-[#C9A45C]">Guest House</span>
                </h2>

                <div className="mt-4 h-1 w-14 rounded-full bg-[#C9A45C]" />

                <p className="mt-5 text-sm leading-7 text-white/75 sm:text-base">
                  Welcome to our dedicated hospitality guest house for investors,
                  channel partners, and site-visit clients visiting Gujarat and
                  Dholera SIR.
                </p>

                <div className="mt-7 space-y-4">
                  <div className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-white/5 p-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#C9A45C] text-[#043927]">
                      <Home size={19} />
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-wider text-white/50">
                        Location Name
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-white">
                        Rameshwar Paradise Club House
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-white/5 p-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#C9A45C]">
                      <MapPin size={19} />
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-wider text-white/50">
                        Coordinates
                      </p>
                      <p className="mt-0.5 text-sm font-medium text-white/85">
                        Gujarat, India (22.8972° N, 72.4805° E)
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a
                  href={GUEST_HOUSE_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#C9A45C] px-5 py-3 text-sm font-semibold text-[#111111] transition hover:bg-white"
                >
                  Open in Google Maps
                  <ExternalLink size={15} />
                </a>

                <a
                  href="tel:+919773892312"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-5 py-3 text-sm font-semibold text-white transition hover:border-[#C9A45C] hover:text-[#C9A45C]"
                >
                  <Phone size={15} />
                  Call for Visit
                </a>
              </div>
            </div>

            {/* Right Embedded Google Map */}
            <div className="relative min-h-[360px] bg-gray-100 lg:min-h-[460px]">
              <iframe
                src={GUEST_HOUSE_EMBED_URL}
                className="h-full min-h-[360px] w-full border-0 lg:min-h-[460px]"
                allowFullScreen
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
                title="HR Realty Guest House — Rameshwar Paradise Club House"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
