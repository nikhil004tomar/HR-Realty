import type { Metadata } from "next";
import RegisterClient from "./RegisterClient";

export const metadata: Metadata = {
  title: "Customer Registration | HR Realty International",
  description:
    "Create your verified HR Realty International customer account to explore Dholera SIR plotted projects and manage your property preferences.",
  robots: { index: false, follow: true },
};

export default function RegisterPage() {
  return <RegisterClient />;
}
