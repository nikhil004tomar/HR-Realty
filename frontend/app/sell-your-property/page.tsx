import type { Metadata } from "next";
import SellPropertyClient from "./SellPropertyClient";

const SITE_URL = "https://www.thehrrealty.com";
const PAGE_URL = `${SITE_URL}/sell-your-property`;

export const metadata: Metadata = {
  title: "Sell Your Land or Property in Dholera SIR",
  description:
    "Looking to sell residential, commercial, industrial, or agricultural land in Dholera SIR, Gujarat? Submit your plot details to HR Realty International for transparent valuation and verified buyer reach.",
  keywords: [
    "sell property Dholera",
    "sell land Dholera SIR",
    "sell plot in Dholera",
    "Dholera land resale",
    "sell agricultural land Dholera",
    "sell commercial land Dholera SIR",
    "Dholera SIR property valuation",
    "Dholera TP1 TP2 TP3 TP4 land",
    "NA NOC land Dholera",
    "HR Realty International",
  ],
  alternates: {
    canonical: PAGE_URL,
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: PAGE_URL,
    siteName: "HR Realty International",
    title: "Sell Your Land or Property in Dholera SIR | HR Realty International",
    description:
      "Submit your plot or land details in Dholera SIR. Connect with verified investors and buyers with fair valuation and clear documentation support.",
    images: [
      {
        url: "/images/logo.webp",
        width: 1200,
        height: 630,
        alt: "Sell Your Land or Property in Dholera SIR - HR Realty International",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Sell Your Land or Property in Dholera SIR | HR Realty International",
    description:
      "Sell your residential, commercial, or agricultural land in Dholera SIR with transparent valuation and verified buyers.",
    images: ["/images/logo.webp"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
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
      name: "Sell Your Property",
      item: PAGE_URL,
    },
  ],
};

const webPageSchema = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  name: "Sell Your Land or Property in Dholera SIR",
  url: PAGE_URL,
  description:
    "Submit your residential, commercial, industrial, or agricultural land details in Dholera SIR, Gujarat to connect with verified buyers through HR Realty International.",
  inLanguage: "en-IN",
  isPartOf: {
    "@id": `${SITE_URL}/#website`,
  },
};

const serviceSchema = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Property Selling & Land Monetization Assistance",
  serviceType: "Real Estate Land Sale Advisory",
  provider: {
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: "HR Realty International",
    url: SITE_URL,
  },
  areaServed: {
    "@type": "Place",
    name: "Dholera SIR, Gujarat, India",
  },
  description:
    "Professional property marketing, verified buyer matching, land valuation, and documentation assistance for land sellers across Dholera SIR.",
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "What types of land or properties can I sell through HR Realty?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "You can submit residential plots, commercial plots, agricultural land, industrial land, and investment parcels located in Dholera SIR and surrounding growth corridors.",
      },
    },
    {
      "@type": "Question",
      name: "How is the expected total price calculated on the Sell Your Property form?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "The form automatically calculates your estimated total valuation by multiplying your land size in square yards by your expected price per square yard, and our team reviews current TP-wise market demand before connecting with buyers.",
      },
    },
    {
      "@type": "Question",
      name: "Do I need NA approval or clear title before submitting my land details?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Both Ready NA and Applied NA properties can be submitted. Sharing your NA status and Town Planning (TP) zone helps our land advisory team match your property with the right buyers.",
      },
    },
    {
      "@type": "Question",
      name: "Which Dholera SIR Town Planning (TP) schemes do you cover?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "We assist property owners across TP 1, TP 2, TP 3, TP 4, TP 5, TP 6, and adjacent Dholera SIR activation and investment zones.",
      },
    },
  ],
};

export default function SellYourPropertyPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbSchema).replace(/</g, "\\u003c"),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(webPageSchema).replace(/</g, "\\u003c"),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(serviceSchema).replace(/</g, "\\u003c"),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqSchema).replace(/</g, "\\u003c"),
        }}
      />
      <SellPropertyClient />
    </>
  );
}
