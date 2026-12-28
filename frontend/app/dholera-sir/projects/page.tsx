import type { Metadata } from "next";
import DholeraSIR from "@/components/dholera/DholeraSIR";
import InquiryForm from "@/components/about/InquiryForm";

const SITE_URL = "https://www.thehrrealty.com";

export const metadata: Metadata = {
  title: "About Dholera SIR | Dholera Smart City Guide, TP Schemes & Real Estate",
  description:
    "Everything about Dholera and Dholera Special Investment Region (SIR), Gujarat. Explore Dholera Smart City town planning schemes, 22 villages, DMIC industrial corridor, connectivity, and plotted real estate opportunities.",
  keywords: [
    "About Dholera",
    "About Dholera SIR",
    "Dholera",
    "Dholera SIR",
    "Dholera Smart City",
    "Dholera Special Investment Region",
    "Dholera SIR projects",
    "Dholera town planning schemes",
    "Dholera 22 villages",
    "Dholera real estate",
    "Dholera land investment",
    "Dholera Gujarat",
  ],
  alternates: {
    canonical: `${SITE_URL}/dholera-sir/projects`,
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: `${SITE_URL}/dholera-sir/projects`,
    siteName: "HR Realty International",
    title: "About Dholera SIR | Dholera Smart City Guide & Opportunities",
    description:
      "Learn about Dholera SIR Smart City, town planning schemes, connectivity, industrial growth, and verified real estate investment opportunities.",
    images: [
      {
        url: "/images/dholera-sir/abcd-building.webp",
        width: 1200,
        height: 630,
        alt: "About Dholera SIR Smart City",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "About Dholera SIR | Dholera Smart City Guide",
    description:
      "Complete guide about Dholera SIR, Smart City master plan, and real estate investments.",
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
    {
      "@type": "ListItem",
      position: 3,
      name: "About Dholera SIR",
      item: `${SITE_URL}/dholera-sir/projects`,
    },
  ],
};

const aboutDholeraSchema = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  name: "About Dholera SIR — Dholera Special Investment Region Guide",
  url: `${SITE_URL}/dholera-sir/projects`,
  description:
    "Detailed overview about Dholera Special Investment Region (SIR), town planning schemes, infrastructure, and investment potential.",
  about: {
    "@type": "Place",
    name: "Dholera Special Investment Region, Gujarat, India",
  },
};

export default function AboutDholeraSIRPage() {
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
          __html: JSON.stringify(aboutDholeraSchema),
        }}
      />
      <DholeraSIR />

      <section id="inquiry-form" className="scroll-mt-24">
        <InquiryForm />
      </section>
    </>
  );
}