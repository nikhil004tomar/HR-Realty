"use client";

import { usePathname } from "next/navigation";
import { FaWhatsapp } from "react-icons/fa";
import { ENABLE_CHRISTMAS_THEME } from "@/components/ChristmasTheme";

const WHATSAPP_NUMBER = "919773892312";
const WHATSAPP_DEFAULT_MESSAGE =
  "Hello HR Realty International, I would like to inquire about Dholera SIR properties.";

const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  WHATSAPP_DEFAULT_MESSAGE
)}`;

export default function WhatsAppFloatingButton() {
  const pathname = usePathname();

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const positionClasses = ENABLE_CHRISTMAS_THEME
    ? "bottom-16 right-4 sm:bottom-[68px] sm:right-5"
    : "bottom-5 right-4 sm:bottom-6 sm:right-6";

  return (
    <div
      className={`fixed z-[1065] flex items-center gap-3 ${positionClasses}`}
    >
      <a
        href={WHATSAPP_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with HR Realty International on WhatsApp"
        title="Chat on WhatsApp (+91 97738 92312)"
        className="group relative flex items-center"
      >
        {/* Desktop Hover Pill */}
        <span className="pointer-events-none mr-3 hidden items-center gap-2 rounded-full border border-[#25D366]/45 bg-[#043927]/95 px-3.5 py-2 text-xs font-semibold tracking-wide text-white opacity-0 shadow-[0_8px_24px_rgba(4,57,39,0.45)] backdrop-blur-md transition-all duration-300 translate-x-2 group-hover:translate-x-0 group-hover:opacity-100 sm:inline-flex">
          <span className="h-2 w-2 rounded-full bg-[#25D366] shadow-[0_0_8px_#25D366]" />
          <span>Chat on WhatsApp</span>
        </span>

        {/* Glowing Button Wrapper */}
        <span className="relative flex h-13 w-13 items-center justify-center sm:h-14 sm:w-14">
          {/* Outer Expanding Glow Ring */}
          <span
            aria-hidden="true"
            className="whatsapp-glow-ring pointer-events-none absolute inset-0 rounded-full bg-[#25D366]/45"
          />

          {/* Ambient Radial Halo */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-1.5 rounded-full bg-[#25D366]/30 blur-md transition-all duration-300 group-hover:-inset-2.5 group-hover:bg-[#25D366]/50"
          />

          {/* Core Button */}
          <span className="whatsapp-glow-btn relative flex h-13 w-13 items-center justify-center rounded-full border border-white/35 bg-gradient-to-br from-[#2ee673] via-[#25D366] to-[#128C7E] text-white transition-transform duration-300 group-hover:scale-110 group-active:scale-95 sm:h-14 sm:w-14">
            <FaWhatsapp className="h-7 w-7 drop-shadow-[0_2px_6px_rgba(0,0,0,0.28)] sm:h-8 sm:w-8" />
          </span>
        </span>
      </a>
    </div>
  );
}
