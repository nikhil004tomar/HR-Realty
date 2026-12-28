import type { Metadata } from "next";

import Hero from "@/components/Hero";
import DholeraSIRMap from "@/components/DholeraSIRMap";
import DholeraGrowthSection from "@/components/DholeraGrowthSection";
import ProjectSection from "@/components/ProjectSection";
import HomeGallery from "@/components/HomeGallery";
import OurProjects from "@/components/OurProjects";
import Testimonials from "@/components/Testimonials";
import FAQSection from "@/components/FAQSection";
import GuestHouseLocation from "@/components/GuestHouseLocation";
import InquiryForm from "@/components/InquiryForm";

export const metadata: Metadata = {
  title:
    "Dholera Real Estate, About Dholera SIR & Property Opportunities | HR Realty International",

  description:
    "Discover everything about Dholera, Dholera SIR Smart City, and verified residential plots, plotted developments, bulk land, and real estate investment opportunities in Dholera, Gujarat with HR Realty International.",

  keywords: [
    "Dholera",
    "About Dholera",
    "About Dholera SIR",
    "Dholera SIR",
    "Dholera Smart City",
    "Dholera SIR real estate",
    "Dholera property",
    "Dholera land",
    "Dholera plots",
    "Dholera residential plots",
    "Dholera investment",
    "Dholera SIR Gujarat",
    "Dholera real estate",
    "Dholera plotted development",
    "Dholera bulk land",
    "Dholera channel partner",
    "Dholera International Airport",
    "Ahmedabad Dholera Expressway",
    "Dholera SIR master plan",
    "DMIC Dholera",
    "Dholera infrastructure",
  ],

  alternates: {
    canonical: "https://www.thehrrealty.com/",
  },

  openGraph: {
    title:
      "Dholera SIR Real Estate & About Dholera Smart City | HR Realty International",
    description:
      "Explore Dholera Smart City insights, land, residential plots, plotted developments, bulk land, and channel partner opportunities in Dholera SIR, Gujarat.",
    url: "https://www.thehrrealty.com/",
    siteName: "HR Realty International",
    type: "website",
    locale: "en_IN",
    images: [
      {
        url: "/images/logo.png",
        width: 1200,
        height: 630,
        alt: "HR Realty International - Dholera SIR Real Estate",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Dholera SIR Real Estate & About Dholera | HR Realty International",
    description:
      "Explore Dholera Smart City, residential plots, bulk land, and property opportunities in Dholera SIR, Gujarat.",
    images: ["/images/logo.png"],
  },
};

const homeFaqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "What is Dholera Smart City?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Dholera Smart City is India's first and largest Greenfield Smart City, strategically planned under the Delhi-Mumbai Industrial Corridor (DMIC). Spread across approximately 920 sq. km, Dholera SIR (Special Investment Region) includes Dholera International Airport, Ahmedabad-Dholera Expressway, semiconductor and EV industrial zones, and multimodal logistics connectivity.",
      },
    },
    {
      "@type": "Question",
      name: "Is Dholera Smart City a good investment in 2026?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Dholera is an infrastructure-led development opportunity driven by the Dholera International Airport, Ahmedabad-Dholera Expressway, and semiconductor/industrial zones. Investors should evaluate individual projects, locations, legal documentation, and development status.",
      },
    },
    {
      "@type": "Question",
      name: "What is the price of residential plots in Dholera?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Plot prices in Dholera vary depending on location, connectivity, proximity to major infrastructure, legal status and zoning, development stage, and plot specifications.",
      },
    },
    {
      "@type": "Question",
      name: "Is Dholera a government-approved project?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Dholera SIR is a government-notified and planned development in Gujarat supported by planning and development authorities associated with Dholera SIR and the Delhi-Mumbai Industrial Corridor.",
      },
    },
    {
      "@type": "Question",
      name: "What are the latest updates in Dholera Smart City?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Major developments in Dholera Smart City include Dholera International Airport development, Ahmedabad-Dholera Expressway development, semiconductor and electronics manufacturing ecosystem, renewable energy development, and Activation Area infrastructure.",
      },
    },
  ],
};

const homePageSchema = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  "@id": "https://www.thehrrealty.com/#webpage",
  url: "https://www.thehrrealty.com/",
  name: "Dholera Real Estate, About Dholera SIR & Property Opportunities | HR Realty International",
  description:
    "Discover everything about Dholera, Dholera SIR Smart City, and verified residential plots, plotted developments, bulk land, and real estate investment opportunities in Gujarat.",
  inLanguage: "en-IN",
  about: {
    "@type": "Place",
    name: "Dholera Special Investment Region (Dholera SIR), Gujarat, India",
  },
  isPartOf: {
    "@id": "https://www.thehrrealty.com/#website",
  },
};

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(homePageSchema),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(homeFaqSchema),
        }}
      />
      <main className="min-h-screen bg-[#043927]">
      {/* =====================================================
          HERO
      ===================================================== */}

      <section aria-label="Dholera SIR real estate">
        <Hero />
      </section>

      {/* =====================================================
          DHOLERA SIR MAP
      ===================================================== */}

      <section
        aria-labelledby="dholera-location-heading"
        className="bg-[#043927]"
      >
        <h2 id="dholera-location-heading" className="sr-only">
          About Dholera SIR Location, Master Plan and Connectivity
        </h2>

        <DholeraSIRMap />
        {/*
        
        */}

      </section>

      {/* =====================================================
          DHOLERA GROWTH & MILESTONES
      ===================================================== */}

      <DholeraGrowthSection />

      {/* =====================================================
          REAL ESTATE PROJECTS
      ===================================================== */}

      <section
        aria-labelledby="real-estate-projects-heading"
        className="bg-[#043927]"
      >
        <h2 id="real-estate-projects-heading" className="sr-only">
          Dholera SIR Real Estate Projects
        </h2>

        <OurProjects />
      </section>

      {/* =====================================================
          PROJECT INFORMATION
      ===================================================== */}

      <section
        aria-labelledby="project-opportunities-heading"
        className="bg-[#043927]"
      >
        <h2 id="project-opportunities-heading" className="sr-only">
          Property Opportunities in Dholera SIR
        </h2>

        <ProjectSection />
      </section>

      {/* =====================================================
          MEDIA GALLERY AUTO-SCROLL
      ===================================================== */}

      <section
        aria-label="HR Realty moments and milestones gallery"
        className="bg-[#043927]"
      >
        <HomeGallery />
      </section>

      {/* =====================================================
          TESTIMONIALS
      ===================================================== */}

      <section
        aria-labelledby="testimonials-heading"
        className="bg-[#043927]"
      >
        <h2 id="testimonials-heading" className="sr-only">
          Client Testimonials
        </h2>

        <Testimonials />
      </section>

      {/* =====================================================
          FAQ
      ===================================================== */}

      <section
        aria-labelledby="faq-heading"
        className="bg-[#043927]"
      >
        <h2 id="faq-heading" className="sr-only">
          About Dholera &amp; Dholera Smart City — Frequently Asked Questions
        </h2>

        <FAQSection />
      </section>

      {/* =====================================================
          GUEST HOUSE LOCATION
      ===================================================== */}

      <GuestHouseLocation />

      {/* =====================================================
          PROPERTY INQUIRY
      ===================================================== */}

      <section
        aria-labelledby="property-inquiry-heading"
        className="bg-[#043927]"
      >
        <h2 id="property-inquiry-heading" className="sr-only">
          Dholera SIR Property Inquiry
        </h2>

        <InquiryForm />
      </section>
      </main>
    </>
  );
}