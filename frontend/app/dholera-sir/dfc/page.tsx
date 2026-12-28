import type { Metadata } from "next";
import DFC from "@/components/dholera/DFC";
import InquiryForm from "@/components/about/InquiryForm";

const SITE_URL = "https://www.thehrrealty.com";

export const metadata: Metadata = {
  title:
    "Dedicated Freight Corridor (DFC) & Dholera SIR Logistics | About Dholera",
  description:
    "Learn about the Western Dedicated Freight Corridor (DFC) and its strategic freight and rail logistics connectivity to Dholera SIR Smart City in Gujarat.",
  keywords: [
    "DFC Dholera",
    "Dedicated Freight Corridor Dholera",
    "About Dholera",
    "Dholera SIR logistics",
    "Dholera rail connectivity",
    "Dholera Smart City",
    "Dholera SIR Gujarat",
  ],
  alternates: {
    canonical: `${SITE_URL}/dholera-sir/dfc`,
  },
  openGraph: {
    title: "Dedicated Freight Corridor (DFC) | Dholera SIR",
    description:
      "How the Dedicated Freight Corridor connects Dholera SIR with industrial and port logistics hubs across India.",
    url: `${SITE_URL}/dholera-sir/dfc`,
    siteName: "HR Realty International",
    type: "website",
  },
  robots: { index: true, follow: true },
};

export default function DFCPage() {
  return (
    <>
      <DFC />
      <InquiryForm />
    </>
  );
}