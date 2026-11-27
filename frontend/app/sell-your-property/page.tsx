import type { Metadata } from "next";
import SellPropertyClient from "./SellPropertyClient";

const SITE_URL = "https://www.thehrrealty.com";

export const metadata: Metadata = {
  title: "Sell Your Land or Property in Dholera SIR | HR Realty International",
  description:
    "Sell your agricultural, residential, or commercial land in Dholera SIR with HR Realty International. Get verified buyer reach, transparent evaluation, and seamless documentation.",
  keywords: [
    "sell property Dholera",
    "sell land Dholera SIR",
    "sell plots Dholera",
    "Dholera real estate buyers",
    "property valuation Dholera SIR",
    "sell agricultural land Dholera",
    "monetize land Dholera",
  ],
  alternates: {
    canonical: `${SITE_URL}/sell-your-property`,
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: `${SITE_URL}/sell-your-property`,
    siteName: "HR Realty International",
    title: "Sell Your Land or Property in Dholera SIR",
    description:
      "Looking to sell your plot or land in Dholera SIR? Connect with verified investors and buyers through HR Realty International.",
    images: [
      {
        url: "/images/logo.png",
        width: 1200,
        height: 630,
        alt: "Sell Property in Dholera SIR",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Sell Your Land or Property in Dholera SIR | HR Realty",
    description:
      "Sell your land with fair valuation and verified buyers in Dholera SIR.",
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
      name: "Sell Your Property",
      item: `${SITE_URL}/sell-your-property`,
    },
  ],
};

const serviceSchema = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Property Selling & Land Monetization Assistance",
  provider: {
    "@type": "Organization",
    name: "HR Realty International",
    url: SITE_URL,
  },
  areaServed: {
    "@type": "Place",
    name: "Dholera SIR, Gujarat, India",
  },
  description:
    "Professional property marketing, verified buyer matching, valuation, and legal documentation for land sellers in Dholera SIR.",
};

export default function SellYourPropertyPage() {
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
          __html: JSON.stringify(serviceSchema),
        }}
      />
      <SellPropertyClient />
    </>
  );
}
