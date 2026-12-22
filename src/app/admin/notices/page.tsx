import type { Metadata } from "next";
import { AdminNoticesManager } from "@/components/AdminNoticesManager";

export const metadata: Metadata = {
  title: "Admin Notices",
  robots: { index: false, follow: false },
};

export default function AdminNoticesPage() {
  return <AdminNoticesManager />;
}
