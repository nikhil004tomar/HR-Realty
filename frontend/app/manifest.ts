import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "HR Realty International | Dholera SIR Real Estate",
    short_name: "HR Realty",
    description:
      "Explore verified plotted developments, commercial land, and real estate investment opportunities in Dholera SIR, Gujarat.",
    start_url: "/",
    display: "standalone",
    background_color: "#043927",
    theme_color: "#043927",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
      {
        src: "/images/logo.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
