import {
  BRANCH_REGISTRY,
  CENTRAL_SITE,
  getSiteUrl,
  isBranchSlug,
  type SiteKey,
} from "@/config/branches";
import { SITE_CONFIG } from "@/config/site";

/**
 * Generates clean Schema.org JSON-LD (`EducationalOrganization` for Central,
 * `School` for each branch). Strictly omits `null` / unverified NAP fields so
 * search engines never receive fabricated phones, addresses, or emails.
 */
export function StructuredData({ siteKey }: { siteKey: SiteKey }) {
  const canonicalBase = getSiteUrl(siteKey);

  let schema: Record<string, unknown>;

  if (siteKey === "central" || !isBranchSlug(siteKey)) {
    schema = {
      "@context": "https://schema.org",
      "@type": "EducationalOrganization",
      name: CENTRAL_SITE.name,
      alternateName: [SITE_CONFIG.schoolDisplayName, SITE_CONFIG.schoolSeoAlternateName],
      url: canonicalBase,
      logo: `${canonicalBase}/images/school-logo.png`,
      foundingDate: String(SITE_CONFIG.society.estYear),
      areaServed: {
        "@type": "City",
        name: "Hyderabad",
      },
      ...(SITE_CONFIG.society.centralPhone
        ? { telephone: SITE_CONFIG.society.centralPhone }
        : {}),
      ...(SITE_CONFIG.society.centralEmail
        ? { email: SITE_CONFIG.society.centralEmail }
        : {}),
      ...(SITE_CONFIG.society.headOfficeAddress
        ? {
            address: {
              "@type": "PostalAddress",
              streetAddress: SITE_CONFIG.society.headOfficeAddress,
              addressLocality: "Hyderabad",
              addressRegion: "Telangana",
              addressCountry: "IN",
            },
          }
        : {}),
    };
  } else {
    const branch = BRANCH_REGISTRY[siteKey];
    schema = {
      "@context": "https://schema.org",
      "@type": "School",
      name: `${branch.schoolName} — ${branch.branchName}`,
      alternateName: `${SITE_CONFIG.schoolSeoAlternateName} — ${branch.branchName}`,
      url: canonicalBase,
      logo: `${canonicalBase}/images/school-logo.png`,
      parentOrganization: {
        "@type": "EducationalOrganization",
        name: CENTRAL_SITE.name,
        foundingDate: String(SITE_CONFIG.society.estYear),
        url: getSiteUrl("central"),
      },
      ...(branch.estYear ? { foundingDate: String(branch.estYear) } : {}),
      ...(branch.phone ? { telephone: branch.phone } : {}),
      ...(branch.email ? { email: branch.email } : {}),
      ...(branch.address
        ? {
            address: {
              "@type": "PostalAddress",
              streetAddress: branch.address,
              addressLocality: branch.city,
              addressRegion: "Telangana",
              addressCountry: "IN",
            },
          }
        : {
            address: {
              "@type": "PostalAddress",
              addressLocality: branch.locality,
              addressRegion: "Telangana",
              addressCountry: "IN",
            },
          }),
    };
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
