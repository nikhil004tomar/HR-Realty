import { GoogleAnalytics } from "@next/third-parties/google";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

import Footer from "@/components/Footer";
import GsapScrollBar from "@/components/GsapScrollBar";
import PillNav from "@/components/PillNav";
import SeedSproutLoader from "@/components/SeedSproutLoader";
import WhatsAppFloatingButton from "@/components/WhatsAppFloatingButton";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = "https://www.thehrrealty.com";

/* ================= GLOBAL SEO ================= */

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),

  title: {
    default: "HR Realty International | Dholera SIR Real Estate & About Dholera Smart City",
    template: "%s | HR Realty International",
  },

  description:
    "Explore Dholera, learn about Dholera SIR Smart City, and discover verified land, residential plots, plotted developments, and bulk land opportunities in Dholera, Gujarat with HR Realty International.",

  keywords: [
    "Dholera",
    "About Dholera",
    "About Dholera SIR",
    "Dholera SIR",
    "Dholera Smart City",
    "Dholera Special Investment Region",
    "Dholera SIR real estate",
    "Dholera property",
    "Dholera plots",
    "Dholera residential plots",
    "Dholera land",
    "Dholera investment",
    "Dholera SIR property",
    "Dholera real estate company",
    "Dholera plotted development",
    "Dholera bulk land",
    "Dholera channel partner",
    "Dholera SIR Gujarat",
    "Dholera International Airport",
    "Ahmedabad Dholera Expressway",
    "Dholera SIR master plan",
    "DMIC Dholera",
    "DFC Dholera",
    "HR Realty International",
  ],

  authors: [
    {
      name: "HR Realty International",
      url: siteUrl,
    },
  ],

  creator: "HR Realty International",
  publisher: "HR Realty International",

  alternates: {
    canonical: "/",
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

  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    siteName: "HR Realty International",
    title: "HR Realty International | Dholera SIR Real Estate",
    description:
      "Explore real estate, land and property opportunities in Dholera SIR, Gujarat.",
    images: [
      {
        url: "/images/logo.webp",
        alt: "HR Realty International",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "HR Realty International | Dholera SIR Real Estate",
    description:
      "Real estate and land opportunities in Dholera SIR, Gujarat.",
    images: ["/images/logo.webp"],
  },

  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/favicon.ico",
  },
};

/* ================= STRUCTURED DATA ================= */

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": ["Organization", "RealEstateAgent"],
  "@id": `${siteUrl}/#organization`,
  name: "HR Realty International",
  url: `${siteUrl}/`,
  logo: `${siteUrl}/images/logo.png`,
  image: `${siteUrl}/images/logo.png`,
  telephone: "+91-97738-92312",
  email: "hrrealtyinternational@gmail.com",
  description:
    "HR Realty International is a trusted real estate partner specializing in Dholera SIR, Dholera Smart City information, verified plotted developments, residential plots, and bulk land opportunities in Gujarat, India.",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Office No-1909, 18th Floor, Galaxy Blue Sapphire Plaza, Sector-4",
    addressLocality: "Greater Noida West",
    postalCode: "201309",
    addressCountry: "IN",
  },
  areaServed: [
    {
      "@type": "Place",
      name: "Dholera, Gujarat, India",
    },
    {
      "@type": "Place",
      name: "Dholera SIR (Special Investment Region), Gujarat, India",
    },
  ],
  knowsAbout: [
    "Dholera",
    "About Dholera",
    "Dholera SIR",
    "Dholera Smart City",
    "Dholera Real Estate",
    "Dholera Plotted Development",
    "Dholera Bulk Land",
  ],
  sameAs: [
    "https://www.linkedin.com/company/hr-realty-international-pvt-ltd/posts/?viewAsMember=true",
    "https://www.facebook.com/profile.php?id=61592553636902",
    "https://www.instagram.com/hrrealtygroup/",
    "https://www.youtube.com/@HR_REALTYGROUP",
    "https://x.com/HRREALTYT",
  ],
};

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${siteUrl}/#website`,
  name: "HR Realty International",
  url: `${siteUrl}/`,
  publisher: {
    "@id": `${siteUrl}/#organization`,
  },
  inLanguage: "en-IN",
};

/* ================= ROOT LAYOUT ================= */

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <GsapScrollBar />
        <SeedSproutLoader />
        {/* Organization and website structured data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationSchema).replace(
              /</g,
              "\\u003c"
            ),
          }}
        />

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(websiteSchema).replace(
              /</g,
              "\\u003c"
            ),
          }}
        />

        <PillNav
          items={[
            {
              label: "Home",
              href: "/",
            },
            {
              label: "About Us",
              href: "/about",
            },
            {
              label: "Projects",
              href: "/projects",
            },
            {
              label: "Gallery",
              href: "/gallery",
            },
            {
              label: "Bulk Land",
              href: "/bulk-land",
            },
            {
              label: "Dholera SIR",
              href: "/dholera-sir",
              children: [
                {
                  label: "Connectivity",
                  href: "/dholera-sir/connectivity",
                },
                {
                  label: "Kalpasar Project",
                  href: "/dholera-sir/kalpasar",
                },
                {
                  label: "ABCD Building",
                  href: "/dholera-sir/abcd-building",
                },
                {
                  label: "About Dholera SIR",
                  href: "/dholera-sir/projects",
                },
                {
                  label: "Running & Completed Projects",
                  href: "/dholera-sir/running-completed-projects",
                },
                {
                  label: "DMIC",
                  href: "/dholera-sir/dmic",
                },
                {
                  label: "DFC",
                  href: "/dholera-sir/dfc",
                },
                {
                  label: "GIDB",
                  href: "/dholera-sir/gidb",
                },
                {
                  label: "DRDA",
                  href: "/dholera-sir/drda",
                },
                {
                  label: "Maps",
                  href: "/dholera-sir/maps",
                },
              ],
            },
            {
              label: "Channel Partner",
              ariaLabel: "Become Channel Partner",
              href: "/channel-partner",
            },
            {
              label: "Sell Property",
              ariaLabel: "Sell Your Property",
              href: "/sell-your-property",
            },
            {
              label: "Contact",
              ariaLabel: "Contact Us",
              href: "/contact",
              children: [
                {
                  label: "Careers",
                  href: "/careers",
                },
              ],
            },
          ]}
          activeHref="/"
          ease="power2.out"
          baseColor="#043927"
          pillColor="transparent"
          pillTextColor="#FFFFFF"
          hoveredPillTextColor="#C9A45C"
          initialLoadAnimation
        />

        {children}

        <Footer />
        <WhatsAppFloatingButton />
        <GoogleAnalytics gaId="G-HWVYMNSTVD" />
      </body>
    </html>
  );
}
