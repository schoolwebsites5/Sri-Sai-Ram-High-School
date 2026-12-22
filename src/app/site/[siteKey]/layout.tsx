import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  ALL_SITE_KEYS,
  BRANCH_REGISTRY,
  getSiteUrl,
  isValidSiteKey,
} from "@/config/branches";
import { SITE_CONFIG } from "@/config/site";

export function generateStaticParams() {
  return ALL_SITE_KEYS.map((siteKey) => ({ siteKey }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ siteKey: string }>;
}): Promise<Metadata> {
  const { siteKey } = await params;
  if (!isValidSiteKey(siteKey)) {
    return { title: SITE_CONFIG.schoolDisplayName };
  }

  const canonical = getSiteUrl(siteKey);

  if (siteKey === "central") {
    return {
      metadataBase: new URL(canonical),
      title: {
        absolute: `${SITE_CONFIG.society.name} | ${SITE_CONFIG.schoolDisplayName} Hyderabad`,
      },
      description: `${SITE_CONFIG.society.name} (Est. ${SITE_CONFIG.society.estYear}) operates 5 campuses of ${SITE_CONFIG.schoolDisplayName} (${SITE_CONFIG.schoolSeoAlternateName}) in Krishna Nagar, Venkatagiri, NBT Nagar, VV Nagar / Gayatri Nagar, and Kondapur.`,
      keywords: [
        SITE_CONFIG.schoolDisplayName,
        SITE_CONFIG.schoolSeoAlternateName,
        SITE_CONFIG.society.name,
        "Telangana State Board school Hyderabad",
        "TS SSC high school",
      ],
      alternates: { canonical },
      openGraph: {
        title: `${SITE_CONFIG.society.name} | ${SITE_CONFIG.schoolDisplayName} Hyderabad`,
        description: `${SITE_CONFIG.society.name} (Est. ${SITE_CONFIG.society.estYear}) operates 5 campuses of ${SITE_CONFIG.schoolDisplayName} in Hyderabad.`,
        images: [{ url: "/images/school-logo.png", width: 780, height: 621, alt: `${SITE_CONFIG.schoolDisplayName} logo` }],
      },
    };
  }

  const branch = BRANCH_REGISTRY[siteKey];
  const estClause = branch.estYear ? ` (Est. ${branch.estYear})` : "";
  return {
    metadataBase: new URL(canonical),
    title: {
      absolute: `${branch.schoolName} — ${branch.branchName}`,
    },
    description: `${branch.schoolName} (${SITE_CONFIG.schoolSeoAlternateName}), ${branch.branchName}${estClause}. ${SITE_CONFIG.curriculum.boardFull} (${SITE_CONFIG.curriculum.medium}) admissions open for AY ${SITE_CONFIG.activeAdmissionYear}.`,
    keywords: [
      `${branch.schoolName} ${branch.branchName}`,
      `${SITE_CONFIG.schoolSeoAlternateName} ${branch.branchName}`,
      SITE_CONFIG.society.name,
      `TS SSC school ${branch.shortName}`,
    ],
    alternates: { canonical },
    openGraph: {
      title: `${branch.schoolName} — ${branch.branchName}`,
      description: `${branch.schoolName}, ${branch.branchName}${estClause} — ${SITE_CONFIG.curriculum.boardFull}.`,
      images: [{ url: "/images/school-logo.png", width: 780, height: 621, alt: `${branch.schoolName} logo` }],
    },
  };
}

export default async function SiteLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ siteKey: string }>;
}) {
  const { siteKey } = await params;
  if (!isValidSiteKey(siteKey)) {
    notFound();
  }
  return <>{children}</>;
}
