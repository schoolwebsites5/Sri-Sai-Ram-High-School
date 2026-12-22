/**
 * Central multi-domain registry for Vidya Educational Society (central)
 * and all 5 Sri Sai Ram High School branches.
 *
 * Swap `hosts` to production domains here once DNS is ready — host-header
 * routing (`src/proxy.ts`), SEO metadata, and cross-domain links all read
 * directly from this single file.
 *
 * Verified data policy:
 * - estYear is locked to 1990 for Krishna Nagar and Vidya Educational Society.
 * - estYear is null for the other 4 branches until management confirms them
 *   (the UI gracefully hides the Est. badge when null).
 * - Unverified addresses, phone numbers, emails, and relative travel times are
 *   explicitly left null rather than populated with invented placeholders.
 */

export type SiteKey =
  | "central"
  | "krishnanagar"
  | "venkatagiri"
  | "nbtnagar"
  | "gayatrinagar"
  | "kondapur";

export type BranchSlug = Exclude<SiteKey, "central">;

export interface BranchRecord {
  slug: BranchSlug;
  order: string;
  /** Always "Sri Sai Ram High School" per brand standard */
  schoolName: "Sri Sai Ram High School";
  /** Branch suffix shown dynamically in heroes, modals, and titles */
  branchName: string;
  shortName: string;
  locality: string;
  city: string;
  /** Locked to 1990 for Krishna Nagar; null hides Est. badge until confirmed */
  estYear: number | null;
  /** First hostname is primary canonical host for links & dev preview */
  hosts: readonly string[];
  /** Verified contact details — leave null until confirmed by management */
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  address: string | null;
  officeHours: string | null;
  directionsQuery: string;
  directionsUrl: string | null;
  mapEmbedUrl: string | null;
  gradesOffered: string;
  principal: {
    name: string | null;
    title: string;
    message: string;
  };
  highlights: readonly string[];
}

export const CENTRAL_SITE = {
  key: "central" as const,
  name: "Vidya Educational Society",
  subtitle: "Parent Trust of Sri Sai Ram High School",
  estYear: 1990 as const,
  hosts: ["central.localhost:3000", "localhost:3000", "127.0.0.1:3000"] as const,
} as const;

export const BRANCH_REGISTRY: Record<BranchSlug, BranchRecord> = {
  krishnanagar: {
    slug: "krishnanagar",
    order: "01",
    schoolName: "Sri Sai Ram High School",
    branchName: "Krishna Nagar",
    shortName: "Krishna Nagar",
    locality: "Krishna Nagar, Hyderabad",
    city: "Hyderabad",
    estYear: 1990,
    hosts: ["krishnanagar.localhost:3000"],
    phone: null,
    whatsapp: null,
    email: null,
    address: null,
    officeHours: null,
    directionsQuery: "Sri Sai Ram High School Krishna Nagar Hyderabad",
    directionsUrl: null,
    mapEmbedUrl: null,
    gradesOffered: "Nursery to Class X (TS SSC)",
    principal: {
      name: null,
      title: "Principal, Krishna Nagar Campus",
      message:
        "Welcome to the flagship campus of Sri Sai Ram High School in Krishna Nagar. Since 1990, our educators have focused on strong academic foundations, disciplined habits, and close partnership with every family. Replace this welcome note with the Principal's verified message.",
    },
    highlights: [
      "Founding campus established in 1990 under Vidya Educational Society",
      "Structured Telangana State Board (SSC) preparation from Primary to Class X",
      "Values-first discipline paired with regular parent communication",
    ],
  },
  venkatagiri: {
    slug: "venkatagiri",
    order: "02",
    schoolName: "Sri Sai Ram High School",
    branchName: "Venkatagiri",
    shortName: "Venkatagiri",
    locality: "Venkatagiri, Hyderabad",
    city: "Hyderabad",
    estYear: null,
    hosts: ["venkatagiri.localhost:3000"],
    phone: null,
    whatsapp: null,
    email: null,
    address: null,
    officeHours: null,
    directionsQuery: "Sri Sai Ram High School Venkatagiri Hyderabad",
    directionsUrl: null,
    mapEmbedUrl: null,
    gradesOffered: "Nursery to Class X (TS SSC)",
    principal: {
      name: null,
      title: "Principal, Venkatagiri Campus",
      message:
        "At our Venkatagiri campus, we nurture curious learners through clear classroom instruction, personal mentorship, and balanced co-curricular growth under the Vidya Educational Society ethos. Replace this welcome note with the Principal's verified message.",
    },
    highlights: [
      "Part of the Vidya Educational Society network serving Hyderabad since 1990",
      "Focused attention across foundational literacy, numeracy, and SSC readiness",
      "Safe, student-centered campus culture with cultural and sports activities",
    ],
  },
  nbtnagar: {
    slug: "nbtnagar",
    order: "03",
    schoolName: "Sri Sai Ram High School",
    branchName: "NBT Nagar",
    shortName: "NBT Nagar",
    locality: "NBT Nagar, Banjara Hills, Hyderabad",
    city: "Hyderabad",
    estYear: null,
    hosts: ["nbtnagar.localhost:3000"],
    phone: null,
    whatsapp: null,
    email: null,
    address: null,
    officeHours: null,
    directionsQuery: "Sri Sai Ram High School NBT Nagar Hyderabad",
    directionsUrl: null,
    mapEmbedUrl: null,
    gradesOffered: "Nursery to Class X (TS SSC)",
    principal: {
      name: null,
      title: "Principal, NBT Nagar Campus",
      message:
        "Our NBT Nagar campus combines structured Telangana State Board academics with warm, attentive mentoring so every child builds confidence inside and outside the classroom. Replace this welcome note with the Principal's verified message.",
    },
    highlights: [
      "Consistent Vidya Educational Society academic calendar and values framework",
      "Dedicated science, language, and mathematics concept reinforcement",
      "Active parent-teacher collaboration throughout the academic year",
    ],
  },
  gayatrinagar: {
    slug: "gayatrinagar",
    order: "04",
    schoolName: "Sri Sai Ram High School",
    branchName: "VV Nagar / Gayatri Nagar",
    shortName: "Gayatri Nagar",
    locality: "VV Nagar / Gayatri Nagar, Hyderabad",
    city: "Hyderabad",
    estYear: null,
    hosts: ["gayatrinagar.localhost:3000"],
    phone: null,
    whatsapp: null,
    email: null,
    address: null,
    officeHours: null,
    directionsQuery: "Sri Sai Ram High School VV Nagar Gayatri Nagar Hyderabad",
    directionsUrl: null,
    mapEmbedUrl: null,
    gradesOffered: "Nursery to Class X (TS SSC)",
    principal: {
      name: null,
      title: "Principal, VV Nagar / Gayatri Nagar Campus",
      message:
        "We welcome families from VV Nagar and Gayatri Nagar to a school community built on academic clarity, respect, and steady personal growth for every learner. Replace this welcome note with the Principal's verified message.",
    },
    highlights: [
      "Anchored by Vidya Educational Society's three-decade educational heritage",
      "Balanced Telangana State Board curriculum with hands-on activities",
      "Regular assessment updates to keep parents closely informed",
    ],
  },
  kondapur: {
    slug: "kondapur",
    order: "05",
    schoolName: "Sri Sai Ram High School",
    branchName: "Kondapur",
    shortName: "Kondapur",
    locality: "Kondapur, Hyderabad",
    city: "Hyderabad",
    estYear: null,
    hosts: ["kondapur.localhost:3000"],
    phone: null,
    whatsapp: null,
    email: null,
    address: null,
    officeHours: null,
    directionsQuery: "Sri Sai Ram High School Kondapur Hyderabad",
    directionsUrl: null,
    mapEmbedUrl: null,
    gradesOffered: "Nursery to Class X (TS SSC)",
    principal: {
      name: null,
      title: "Principal, Kondapur Campus",
      message:
        "In Kondapur, Sri Sai Ram High School delivers dependable, value-rooted State Board education designed to support working families with transparent communication and strong academics. Replace this welcome note with the Principal's verified message.",
    },
    highlights: [
      "Trusted Vidya Educational Society teaching standards in Kondapur",
      "Structured SSC foundation supporting academic confidence and discipline",
      "Holistic exposure through celebrations, assemblies, and student clubs",
    ],
  },
};

export const ALL_BRANCHES: BranchRecord[] = Object.values(BRANCH_REGISTRY);

export const BRANCH_SLUGS: BranchSlug[] = ALL_BRANCHES.map((b) => b.slug);

export const ALL_SITE_KEYS: SiteKey[] = ["central", ...BRANCH_SLUGS];

export function isValidSiteKey(value: string): value is SiteKey {
  return ALL_SITE_KEYS.includes(value as SiteKey);
}

export function isBranchSlug(value: string): value is BranchSlug {
  return BRANCH_SLUGS.includes(value as BranchSlug);
}

export function getBranch(slug: BranchSlug): BranchRecord {
  return BRANCH_REGISTRY[slug];
}

/**
 * Resolves an incoming HTTP Host header to a SiteKey (`central` or branch slug).
 * Matches exact host:port first, then hostname without port (useful behind proxies).
 */
export function resolveSiteKeyFromHost(rawHost: string | null): SiteKey {
  if (!rawHost) return "central";
  const normalized = rawHost.trim().toLowerCase();
  const hostnameOnly = normalized.split(":")[0];

  for (const branch of ALL_BRANCHES) {
    for (const candidate of branch.hosts) {
      const candidateHost = candidate.toLowerCase();
      if (normalized === candidateHost || hostnameOnly === candidateHost.split(":")[0]) {
        return branch.slug;
      }
    }
  }

  for (const candidate of CENTRAL_SITE.hosts) {
    const candidateHost = candidate.toLowerCase();
    if (normalized === candidateHost || hostnameOnly === candidateHost.split(":")[0]) {
      return "central";
    }
  }

  return "central";
}

/** Returns a local/production URL for jumping to a site */
export function getSiteUrl(siteKey: SiteKey, path = ""): string {
  const cleanPath = path.startsWith("/") || path === "" ? path : `/${path}`;
  const isLocalDev = process.env.NODE_ENV !== "production";

  if (siteKey === "central") {
    const host = CENTRAL_SITE.hosts[0];
    return `${isLocalDev ? "http" : "https"}://${host}${cleanPath}`;
  }

  const branch = BRANCH_REGISTRY[siteKey];
  const host = branch.hosts[0];
  return `${isLocalDev ? "http" : "https"}://${host}${cleanPath}`;
}

/** Fallback dev preview route that works on plain localhost:3000 without hosts entries */
export function getPreviewPath(siteKey: SiteKey, subPath = ""): string {
  const cleanSub = subPath.startsWith("/") || subPath === "" ? subPath : `/${subPath}`;
  return `/site/${siteKey}${cleanSub}`;
}

export function getBranchDirectionsHref(branch: BranchRecord): string {
  if (branch.directionsUrl) return branch.directionsUrl;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    branch.directionsQuery
  )}`;
}
