import type { Metadata } from "next";
import DRDA from "@/components/dholera/DRDA";
import InquiryForm from "@/components/about/InquiryForm";

const SITE_URL = "https://www.thehrrealty.com";

export const metadata: Metadata = {
  title:
    "DRDA & Dholera Regional Development Authority | About Dholera SIR Governance",
  description:
    "Learn about the Dholera Regional Development Authority (DRDA / DSIRDA), town planning governance, approvals, and development regulation for Dholera SIR.",
  keywords: [
    "DRDA Dholera",
    "DSIRDA Dholera",
    "Dholera Regional Development Authority",
    "About Dholera",
    "Dholera SIR governance",
    "Dholera Smart City authority",
    "Dholera approvals",
  ],
  alternates: {
    canonical: `${SITE_URL}/dholera-sir/drda`,
  },
  openGraph: {
    title: "DRDA — Dholera Regional Development Authority | HR Realty",
    description:
      "Planning, town planning schemes, and development framework under the Dholera SIR Authority.",
    url: `${SITE_URL}/dholera-sir/drda`,
    siteName: "HR Realty International",
    type: "website",
  },
  robots: { index: true, follow: true },
};

export default function DRDAPage() {
  return (
    <>
      <DRDA />
      <section id="inquiry-form" className="scroll-mt-24">
        <InquiryForm />
      </section>
    </>
  );
}