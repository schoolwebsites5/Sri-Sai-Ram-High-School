import { notFound } from "next/navigation";
import { getBranch, isValidSiteKey } from "@/config/branches";
import {
  getSampleCareers,
  loadAchievements,
  loadGalleryEvents,
  loadNotices,
} from "@/lib/data";
import { CentralHome } from "@/components/CentralHome";
import { BranchHome } from "@/components/BranchHome";
import { StructuredData } from "@/components/StructuredData";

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
    const [{ events, usingFallback }, notices] = await Promise.all([
      loadGalleryEvents({ siteKey: "central", featuredOnly: true }),
      loadNotices("central"),
    ]);
    return (
      <>
        <StructuredData siteKey="central" />
        <CentralHome
          featuredEvents={events}
          usingFallback={usingFallback}
          notices={notices}
          careers={getSampleCareers()}
        />
      </>
    );
  }

  const branch = getBranch(siteKey);
  const [{ events, usingFallback }, notices, achievements] = await Promise.all([
    loadGalleryEvents({ siteKey: branch.slug }),
    loadNotices(branch.slug),
    loadAchievements(branch.slug),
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
      />
    </>
  );
}
