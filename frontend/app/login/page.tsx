import type { Metadata } from "next";
import LoginClient from "./LoginClient";

export const metadata: Metadata = {
  title: "Customer Login | HR Realty International",
  description:
    "Sign in to your HR Realty International customer account with password or 6-digit OTP.",
  robots: { index: false, follow: true },
};

export default function LoginPage() {
  return <LoginClient />;
}
