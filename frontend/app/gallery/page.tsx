import type { Metadata } from "next";
import GalleryHero from "@/components/gallery/GalleryHero";
import GalleryIntro from "@/components/gallery/GalleryIntro";
import GalleryGrid from "@/components/gallery/GalleryGrid";
import GalleryCTA from "@/components/gallery/GalleryCTA";

const SITE_URL = "https://www.thehrrealty.com";

export const metadata: Metadata = {
  title: "Media Gallery & Milestones | HR Realty International",
  description:
    "Explore the visual journey of HR Realty International in Dholera SIR. Browse through verified project photos, smart infrastructure developments, events, and ground site visits.",
  keywords: [
    "HR Realty gallery",
    "Dholera SIR photos",
    "Dholera SIR images",
    "Dholera Smart City photos",
    "Dholera site visit photos",
    "Dholera infrastructure images",
    "HR Realty events",
    "Dholera real estate videos",
  ],
  alternates: {
    canonical: `${SITE_URL}/gallery`,
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: `${SITE_URL}/gallery`,
    siteName: "HR Realty International",
    title: "Media Gallery & Milestones | HR Realty International",
    description:
      "Explore the visual journey of HR Realty International in Dholera SIR. Browse project photos, events, site visits, and smart infrastructure.",
    images: [
      {
        url: "/images/logo.png",
        width: 1200,
        height: 630,
        alt: "HR Realty International Gallery",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Media Gallery & Milestones | HR Realty International",
    description:
      "Explore project photos, events, and ground site visits in Dholera SIR with HR Realty International.",
    images: ["/images/logo.png"],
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
      name: "Gallery",
      item: `${SITE_URL}/gallery`,
    },
  ],
};

const galleryPageSchema = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: "HR Realty International Gallery",
  url: `${SITE_URL}/gallery`,
  description:
    "Photo and video gallery of real estate, plotted developments, and smart city infrastructure in Dholera SIR.",
  isPartOf: {
    "@type": "WebSite",
    name: "HR Realty International",
    url: SITE_URL,
  },
};

export default function GalleryPage() {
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
          __html: JSON.stringify(galleryPageSchema),
        }}
      />

      <main
        className="min-h-screen bg-[#f8f8f5] text-[#17372d]"
        aria-label="HR Realty International Gallery"
      >
        <section aria-label="Gallery Introduction & Hero">
          <GalleryHero />
        </section>

        <section aria-label="Our Progress and Pillars">
          <GalleryIntro />
        </section>

        <section aria-label="Explore Gallery Media">
          <GalleryGrid />
        </section>

        <section aria-label="Connect With HR Realty">
          <GalleryCTA />
        </section>
      </main>
    </>
  );
}
