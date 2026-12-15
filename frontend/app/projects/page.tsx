import type { Metadata } from "next";
import ProjectsHero from "@/components/projects/ProjectsHero";
import ProjectsGrid from "@/components/projects/ProjectsGrid";
import ProjectsIntro from "@/components/projects/ProjectsIntro";
//import ProjectLayoutPlan from "@/components/projects/layout-plan/ProjectLayoutPlan";

const SITE_URL = "https://www.thehrrealty.com";

export const metadata: Metadata = {
  title: "Real Estate Projects in Dholera SIR | HR Realty International",
  description:
    "Explore verified plotted developments, commercial projects, and residential opportunities in Dholera SIR, Gujarat. High-yield real estate investments with legal assurance.",
  keywords: [
    "Dholera SIR projects",
    "Dholera real estate projects",
    "residential plots Dholera",
    "commercial land Dholera SIR",
    "Dholera investment projects",
    "Dholera SIR plotted developments",
    "TP1 Dholera projects",
    "TP2 Dholera projects",
  ],
  alternates: {
    canonical: `${SITE_URL}/projects`,
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: `${SITE_URL}/projects`,
    siteName: "HR Realty International",
    title: "Real Estate Projects in Dholera SIR | HR Realty International",
    description:
      "Discover verified plots and prime property investments in Dholera SIR. Clear titles, strategic locations, and rapid infrastructure access.",
    images: [
      {
        url: "/images/logo.png",
        width: 1200,
        height: 630,
        alt: "HR Realty Projects in Dholera SIR",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Real Estate Projects in Dholera SIR | HR Realty",
    description:
      "Explore premium residential and commercial real estate projects in Dholera SIR.",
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
      name: "Projects",
      item: `${SITE_URL}/projects`,
    },
  ],
};

const collectionSchema = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: "Real Estate Projects in Dholera SIR",
  url: `${SITE_URL}/projects`,
  description:
    "Curated collection of residential, commercial, and industrial plotted real estate projects in Dholera SIR, Gujarat.",
  publisher: {
    "@type": "Organization",
    name: "HR Realty International",
    url: SITE_URL,
  },
};

export default function ProjectsPage() {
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
          __html: JSON.stringify(collectionSchema),
        }}
      />
      <main className="min-h-screen bg-[#043927]">
        <ProjectsHero />
        <div>
          <ProjectsGrid />
        </div>
        {/* <ProjectLayoutPlan
          projectTitle="Dholera Metro City — Sample Township"
          projectSlug="sample-dholera-metro-city"
          mode="viewer"
        /> */}
        <ProjectsIntro />
      </main>
    </>
  );
}
