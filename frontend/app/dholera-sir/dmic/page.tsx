import type { Metadata } from "next";
import DMIC from "@/components/dholera/DMIC";

const SITE_URL = "https://www.thehrrealty.com";

export const metadata: Metadata = {
  title:
    "DMIC & Dholera SIR | Delhi-Mumbai Industrial Corridor | About Dholera",
  description:
    "Understand how the Delhi-Mumbai Industrial Corridor (DMIC) powers Dholera Special Investment Region (SIR) as India's premier greenfield smart industrial city.",
  keywords: [
    "DMIC Dholera",
    "Delhi Mumbai Industrial Corridor Dholera",
    "About Dholera",
    "Dholera SIR",
    "Dholera Smart City",
    "Dholera Industrial City",
    "Dholera Gujarat",
  ],
  alternates: {
    canonical: `${SITE_URL}/dholera-sir/dmic`,
  },
  openGraph: {
    title: "DMIC & Dholera SIR | Delhi-Mumbai Industrial Corridor",
    description:
      "Role of the Delhi-Mumbai Industrial Corridor (DMIC) in developing Dholera SIR, Gujarat.",
    url: `${SITE_URL}/dholera-sir/dmic`,
    siteName: "HR Realty International",
    type: "website",
  },
  robots: { index: true, follow: true },
};

export default function DMICPage() {
  return <DMIC />;
}