import { notFound } from "next/navigation";
import { getBranch, isValidSiteKey } from "@/config/branches";
import {
  getSampleCareers,
  loadAchievements,
  loadGalleryEvents,
  loadNotices,
  loadSitePhotos,
} from "@/lib/data";
import { CentralHome } from "@/components/CentralHome";
import { BranchHome } from "@/components/BranchHome";
import { StructuredData } from "@/components/StructuredData";

// Revalidate quickly so photos/albums/notices uploaded via /admin appear live
export const revalidate = 15;

export default async function SiteHomePage({
  params,
}: {
  params: Promise<{ siteKey: string }>;
}) {
  const { siteKey } = await params;
  if (!isValidSiteKey(siteKey)) {
    notFound();
  }

  if (siteKey === "central") {
    const [{ events, usingFallback }, notices, sitePhotos] = await Promise.all([
      loadGalleryEvents({ siteKey: "central", featuredOnly: true }),
      loadNotices("central"),
      loadSitePhotos("central"),
    ]);
    return (
      <>
        <StructuredData siteKey="central" />
        <CentralHome
          featuredEvents={events}
          usingFallback={usingFallback}
          notices={notices}
          careers={getSampleCareers()}
          sitePhotos={sitePhotos}
        />
      </>
    );
  }

  const branch = getBranch(siteKey);
  const [{ events, usingFallback }, notices, achievements, sitePhotos] =
    await Promise.all([
      loadGalleryEvents({ siteKey: branch.slug }),
      loadNotices(branch.slug),
      loadAchievements(branch.slug),
      loadSitePhotos(branch.slug),
    ]);

  return (
    <>
      <StructuredData siteKey={branch.slug} />
      <BranchHome
        branch={branch}
        events={events}
        usingFallback={usingFallback}
        notices={notices}
        achievements={achievements}
        sitePhotos={sitePhotos}
      />
    </>
  );
}
