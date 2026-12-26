import type { Metadata } from "next";
import DholeraSIR from "@/components/dholera/DholeraSIR";
import DholeraGrowthSection from "@/components/DholeraGrowthSection";

const SITE_URL = "https://www.thehrrealty.com";

export const metadata: Metadata = {
  title: "Dholera SIR Smart City | Vision, Infrastructure & Investment Guide",
  description:
    "Complete guide to Dholera Special Investment Region (SIR) in Gujarat. Learn about DMIC connectivity, ABCD building, expressway, greenfield smart city development and property opportunities.",
  keywords: [
    "Dholera SIR",
    "Dholera Special Investment Region",
    "Dholera Smart City",
    "DMIC Dholera",
    "Dholera SIR Gujarat",
    "Dholera greenfield city",
    "Dholera SIR property investment",
    "Dholera SIR town planning",
    "Dholera SIR master plan",
    "Dholera industrial corridor",
  ],
  alternates: {
    canonical: `${SITE_URL}/dholera-sir`,
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: `${SITE_URL}/dholera-sir`,
    siteName: "HR Realty International",
    title: "Dholera SIR Smart City | Vision, Infrastructure & Opportunities",
    description:
      "Explore India's first platinum-rated greenfield smart city, Dholera SIR. Master plan, trunk infrastructure, connectivity and high-yield real estate investments.",
    images: [
      {
        url: "/images/dholera-sir/abcd-building.webp",
        width: 1200,
        height: 630,
        alt: "Dholera SIR Smart City Infrastructure",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Dholera SIR Smart City | HR Realty International",
    description:
      "Guide to Dholera SIR infrastructure, projects, and land investments.",
    images: ["/images/dholera-sir/abcd-building.webp"],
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
  ],
};

const webpageSchema = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  name: "Dholera Special Investment Region (SIR) Overview",
  url: `${SITE_URL}/dholera-sir`,
  description:
    "Comprehensive overview of Dholera SIR master planning, DMIC connectivity, economic benefits, and plotted development opportunities.",
  publisher: {
    "@type": "Organization",
    name: "HR Realty International",
    url: SITE_URL,
  },
};

export default function DholeraSIRPage() {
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
          __html: JSON.stringify(webpageSchema),
        }}
      />
      <main className="min-h-screen bg-[#043927]">
        <DholeraSIR />
        <DholeraGrowthSection />
      </main>
    </>
  );
}
