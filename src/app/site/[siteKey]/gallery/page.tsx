import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getBranch, isValidSiteKey } from "@/config/branches";
import { SITE_CONFIG } from "@/config/site";
import { loadGalleryEvents } from "@/lib/data";
import { GalleryPageShell } from "@/components/GalleryPageShell";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ siteKey: string }>;
}): Promise<Metadata> {
  const { siteKey } = await params;
  if (!isValidSiteKey(siteKey)) return { title: "Gallery" };
  if (siteKey === "central") {
    return {
      title: {
        absolute: `Combined Highlights Gallery | ${SITE_CONFIG.society.name}`,
      },
    };
  }
  const branch = getBranch(siteKey);
  return {
    title: `Event Gallery — ${branch.branchName}`,
    description: `Visual Year → Event Name photo archive for ${branch.schoolName} (${SITE_CONFIG.schoolSeoAlternateName}), ${branch.branchName}.`,
  };
}

export default async function SiteGalleryPage({
  params,
}: {
  params: Promise<{ siteKey: string }>;
}) {
  const { siteKey } = await params;
  if (!isValidSiteKey(siteKey)) {
    notFound();
  }

  const branch = siteKey === "central" ? undefined : getBranch(siteKey);
  const { events, usingFallback } = await loadGalleryEvents({ siteKey });

  return (
    <GalleryPageShell
      siteKey={siteKey}
      branch={branch}
      events={events}
      usingFallback={usingFallback}
    />
  );
}
