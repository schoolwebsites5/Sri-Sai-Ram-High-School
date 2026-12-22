import type { Metadata } from "next";
import { AdminAchievementsManager } from "@/components/AdminAchievementsManager";

export const metadata: Metadata = {
  title: "Admin Achievements",
  robots: { index: false, follow: false },
};

export default function AdminAchievementsPage() {
  return <AdminAchievementsManager />;
}
