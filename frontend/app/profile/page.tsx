import type { Metadata } from "next";
import ProfileClient from "./ProfileClient";

export const metadata: Metadata = {
  title: "My Profile | HR Realty International",
  description:
    "Manage your HR Realty International customer profile, Dholera SIR property preferences, and security settings.",
  robots: { index: false, follow: false },
};

export default function ProfilePage() {
  return <ProfileClient />;
}
