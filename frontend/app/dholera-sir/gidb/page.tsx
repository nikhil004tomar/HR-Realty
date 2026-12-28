import type { Metadata } from "next";
import GIDB from "@/components/dholera/GIDB";

const SITE_URL = "https://www.thehrrealty.com";

export const metadata: Metadata = {
  title:
    "GIDB & Dholera SIR Infrastructure Development | About Dholera Gujarat",
  description:
    "Explore the Gujarat Infrastructure Development Board (GIDB) and its role in shaping Dholera SIR Smart City, SIR Act policies, and regional infrastructure.",
  keywords: [
    "GIDB Dholera",
    "Gujarat Infrastructure Development Board",
    "About Dholera",
    "Dholera SIR Act",
    "Dholera Smart City",
    "Dholera Gujarat infrastructure",
  ],
  alternates: {
    canonical: `${SITE_URL}/dholera-sir/gidb`,
  },
  openGraph: {
    title: "GIDB & Dholera SIR Infrastructure | HR Realty International",
    description:
      "How GIDB supports planning, policy, and infrastructure execution for Dholera SIR in Gujarat.",
    url: `${SITE_URL}/dholera-sir/gidb`,
    siteName: "HR Realty International",
    type: "website",
  },
  robots: { index: true, follow: true },
};

export default function GIDBPage() {
  return <GIDB />;
}