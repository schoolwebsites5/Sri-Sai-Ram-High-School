import type { Metadata } from "next";
import { AdminSitePhotosManager } from "@/components/AdminSitePhotosManager";

export const metadata: Metadata = {
  title: "Admin Site Photo Slots",
  robots: { index: false, follow: false },
};

export default function AdminPhotosPage() {
  return <AdminSitePhotosManager />;
}
