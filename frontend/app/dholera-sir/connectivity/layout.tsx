import type { Metadata } from "next";

const SITE_URL = "https://www.thehrrealty.com";

export const metadata: Metadata = {
  title:
    "Dholera SIR Connectivity | Airport, Expressway, Rail & Port | About Dholera",
  description:
    "Explore multimodal connectivity in Dholera SIR Smart City: Dholera International Airport, Ahmedabad-Dholera 6-lane Expressway, semi-high-speed rail, DMIC, DFC, and port access.",
  keywords: [
    "Dholera connectivity",
    "Dholera SIR connectivity",
    "About Dholera",
    "Dholera International Airport",
    "Ahmedabad Dholera Expressway",
    "Dholera metro rail",
    "Dholera Smart City transport",
  ],
  alternates: {
    canonical: `${SITE_URL}/dholera-sir/connectivity`,
  },
  openGraph: {
    title: "Dholera SIR Multimodal Connectivity | HR Realty International",
    description:
      "Air, expressway, rail, freight corridor, and port connectivity driving growth in Dholera SIR, Gujarat.",
    url: `${SITE_URL}/dholera-sir/connectivity`,
    siteName: "HR Realty International",
    type: "website",
  },
  robots: { index: true, follow: true },
};

export default function ConnectivityLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
