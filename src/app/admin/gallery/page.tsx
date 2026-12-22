import type { Metadata } from "next";
import { AdminGalleryUploader } from "@/components/AdminGalleryUploader";

export const metadata: Metadata = {
  title: "Admin Gallery Uploader",
  robots: { index: false, follow: false },
};

export default function AdminGalleryPage() {
  return <AdminGalleryUploader />;
}
