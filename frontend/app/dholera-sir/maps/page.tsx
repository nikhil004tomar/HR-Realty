import type { Metadata } from "next";
import Maps from "@/components/dholera/Maps";

const SITE_URL = "https://www.thehrrealty.com";

export const metadata: Metadata = {
  title: "Dholera SIR TP Maps & Sub-TP Maps | Town Planning Schemes 1 to 6",
  description:
    "Explore official Dholera SIR Town Planning (TP) maps, Activation Area (TP 2), and Sub-TP scheme layouts (TP 1A, 1B, 2A, 2B). High-resolution zoning, master plans, and road connectivity.",
  keywords: [
    "Dholera TP map",
    "Dholera SIR TP maps",
    "Dholera sub TP map",
    "Dholera TP 1 map",
    "Dholera TP 2 map",
    "Dholera TP 2A map",
    "Dholera TP 2B map",
    "Dholera Activation Area map",
    "Dholera Town Planning Scheme",
    "Dholera SIR master plan",
    "Dholera zoning map",
  ],
  alternates: {
    canonical: `${SITE_URL}/dholera-sir/maps`,
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: `${SITE_URL}/dholera-sir/maps`,
    siteName: "HR Realty International",
    title: "Dholera SIR TP Maps & Sub-TP Maps | High Resolution Plans",
    description:
      "Interactive Town Planning maps and Sub-TP schemes across Dholera SIR. Inspect zoning, activation areas, and commercial-residential plots.",
    images: [
      {
        url: "/images/bulk-land/Dholera-City-Map.png",
        width: 1200,
        height: 630,
        alt: "Dholera SIR Town Planning Maps",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Dholera SIR TP Maps & Sub-TP Maps | HR Realty",
    description:
      "Explore official Town Planning (TP 1 - TP 6) and Sub-TP maps for Dholera SIR.",
    images: ["/images/bulk-land/Dholera-City-Map.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    {
      "@type": "ListItem",
      position: 1,
      name: "Home",
      item: SITE_URL,
    },
    {
      "@type": "ListItem",
      position: 2,
      name: "Dholera SIR",
      item: `${SITE_URL}/dholera-sir`,
    },
    {
      "@type": "ListItem",
      position: 3,
      name: "Town Planning Maps",
      item: `${SITE_URL}/dholera-sir/maps`,
    },
  ],
};

const mapPageSchema = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: "Dholera SIR Town Planning & Sub-TP Maps Collection",
  url: `${SITE_URL}/dholera-sir/maps`,
  description:
    "Official Town Planning (TP 1 to 6) and Sub-TP maps detailing development zoning, smart infrastructure, and plot layouts in Dholera SIR.",
  isPartOf: {
    "@type": "WebSite",
    name: "HR Realty International",
    url: SITE_URL,
  },
};

export default function MapsPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbSchema),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(mapPageSchema),
        }}
      />
      <Maps />
    </>
  );
}
