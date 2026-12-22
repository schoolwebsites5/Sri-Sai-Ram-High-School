import "server-only";
import { ALL_BRANCHES, type BranchSlug, type SiteKey } from "@/config/branches";
import { SITE_CONFIG } from "@/config/site";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import type {
  AchievementCategory,
  AchievementItem,
  CareerOpening,
  GalleryCategory,
  GalleryEvent,
  GalleryPhoto,
  NoticeCategory,
  NoticeItem,
} from "@/lib/types";

const THEMES: Array<"navy" | "teal" | "gold" | "slate"> = [
  "navy",
  "teal",
  "gold",
  "slate",
];

function makePlaceholderPhotos(
  eventId: string,
  eventName: string,
  count: number,
  startThemeIndex: number
): GalleryPhoto[] {
  return Array.from({ length: count }, (_, idx) => ({
    id: `${eventId}-p${idx + 1}`,
    eventId,
    storagePath: null,
    publicUrl: null,
    thumbnailPath: null,
    thumbnailUrl: null,
    caption: `${eventName} — Photo Slot ${idx + 1} (Upload dual-size WebP via /admin/gallery)`,
    altText: `${eventName} campus photo placeholder ${idx + 1}`,
    width: 1600,
    height: 1000,
    sortOrder: idx,
    placeholderTheme: THEMES[(startThemeIndex + idx) % THEMES.length],
  }));
}

export const SAMPLE_GALLERY_EVENTS: GalleryEvent[] = [
  {
    id: "evt-yg-children-26",
    branchSlug: "krishnanagar",
    academicYear: SITE_CONFIG.currentAcademicYear,
    eventName: "Children's Day Celebrations",
    slug: "childrens-day-celebrations",
    category: "Celebrations",
    eventDate: "2026-11-14",
    description:
      "Placeholder album slot ready for real campus photographs uploaded through /admin/gallery.",
    coverPhotoUrl: null,
    showOnCentral: true,
    photoCount: 6,
    photos: makePlaceholderPhotos("evt-yg-children-26", "Children's Day Celebrations", 6, 0),
    placeholderTheme: "teal",
  },
  {
    id: "evt-vg-science-26",
    branchSlug: "venkatagiri",
    academicYear: SITE_CONFIG.currentAcademicYear,
    eventName: "Science & Maths Exhibition",
    slug: "science-and-maths-exhibition",
    category: "Academics",
    eventDate: "2026-10-22",
    description:
      "Student-built working models and interactive demonstrations aligned with the TS SSC curriculum.",
    coverPhotoUrl: null,
    showOnCentral: true,
    photoCount: 5,
    photos: makePlaceholderPhotos("evt-vg-science-26", "Science & Maths Exhibition", 5, 1),
    placeholderTheme: "navy",
  },
  {
    id: "evt-nbt-sports-26",
    branchSlug: "nbtnagar",
    academicYear: SITE_CONFIG.currentAcademicYear,
    eventName: "Annual Sports Meet",
    slug: "annual-sports-meet",
    category: "Sports",
    eventDate: "2026-09-19",
    description:
      "Track events, house relays, and march-past photography slot — ready for dual-size WebP uploads.",
    coverPhotoUrl: null,
    showOnCentral: true,
    photoCount: 5,
    photos: makePlaceholderPhotos("evt-nbt-sports-26", "Annual Sports Meet", 5, 2),
    placeholderTheme: "gold",
  },
  {
    id: "evt-gn-cultural-26",
    branchSlug: "gayatrinagar",
    academicYear: SITE_CONFIG.currentAcademicYear,
    eventName: "Teachers' Day Assembly",
    slug: "teachers-day-assembly",
    category: "Cultural",
    eventDate: "2026-09-05",
    description:
      "Cultural tributes, student speeches, and campus assembly highlights.",
    coverPhotoUrl: null,
    showOnCentral: true,
    photoCount: 4,
    photos: makePlaceholderPhotos("evt-gn-cultural-26", "Teachers' Day Assembly", 4, 3),
    placeholderTheme: "slate",
  },
  {
    id: "evt-kp-indep-26",
    branchSlug: "kondapur",
    academicYear: SITE_CONFIG.currentAcademicYear,
    eventName: "Independence Day Parade",
    slug: "independence-day-parade",
    category: "Celebrations",
    eventDate: "2026-08-15",
    description:
      "Flag hoisting, patriotic songs, and student performances at our Kondapur campus.",
    coverPhotoUrl: null,
    showOnCentral: true,
    photoCount: 4,
    photos: makePlaceholderPhotos("evt-kp-indep-26", "Independence Day Parade", 4, 0),
    placeholderTheme: "navy",
  },
  {
    id: "evt-yg-prepri-26",
    branchSlug: "krishnanagar",
    academicYear: SITE_CONFIG.currentAcademicYear,
    eventName: "Pre-Primary Colours Day",
    slug: "pre-primary-colours-day",
    category: "Pre-Primary",
    eventDate: "2026-07-28",
    description:
      "Activity-based learning highlights from Nursery, LKG, and UKG classrooms.",
    coverPhotoUrl: null,
    showOnCentral: false,
    photoCount: 4,
    photos: makePlaceholderPhotos("evt-yg-prepri-26", "Pre-Primary Colours Day", 4, 2),
    placeholderTheme: "gold",
  },
  {
    id: "evt-yg-annual-25",
    branchSlug: "krishnanagar",
    academicYear: "2025-26",
    eventName: "Annual Day Celebration",
    slug: "annual-day-celebration",
    category: "Cultural",
    eventDate: "2026-01-24",
    description:
      "Archive slot from AY 2025-26 demonstrating seamless Year → Event Name filtering.",
    coverPhotoUrl: null,
    showOnCentral: true,
    photoCount: 5,
    photos: makePlaceholderPhotos("evt-yg-annual-25", "Annual Day Celebration", 5, 1),
    placeholderTheme: "teal",
  },
  {
    id: "evt-kp-stem-25",
    branchSlug: "kondapur",
    academicYear: "2025-26",
    eventName: "Foundational Reading Week",
    slug: "foundational-reading-week",
    category: "Academics",
    eventDate: "2025-11-18",
    description:
      "Archive slot from AY 2025-26 ready for real classroom photographs.",
    coverPhotoUrl: null,
    showOnCentral: false,
    photoCount: 4,
    photos: makePlaceholderPhotos("evt-kp-stem-25", "Foundational Reading Week", 4, 3),
    placeholderTheme: "slate",
  },
];

export async function loadGalleryEvents(options: {
  siteKey: SiteKey;
  featuredOnly?: boolean;
}): Promise<{ events: GalleryEvent[]; usingFallback: boolean }> {
  const supabase = getSupabaseServerClient();

  if (supabase) {
    try {
      let query = supabase
        .from("gallery_events")
        .select(
          `
          id,
          academic_year,
          event_name,
          slug,
          category,
          event_date,
          description,
          cover_photo_url,
          show_on_central,
          is_published,
          branches!inner ( slug ),
          gallery_photos (
            id,
            event_id,
            storage_path,
            public_url,
            thumbnail_path,
            thumbnail_url,
            caption,
            alt_text,
            width,
            height,
            sort_order
          )
        `
        )
        .eq("is_published", true)
        .order("event_date", { ascending: false });

      if (options.siteKey !== "central") {
        query = query.eq("branches.slug", options.siteKey);
      } else if (options.featuredOnly) {
        query = query.eq("show_on_central", true);
      }

      const { data, error } = await query;

      if (!error && data && data.length > 0) {
        const mapped: GalleryEvent[] = data.map((row) => {
          const branchJoin = Array.isArray(row.branches)
            ? row.branches[0]
            : row.branches;
          const rawPhotos = Array.isArray(row.gallery_photos)
            ? row.gallery_photos
            : [];
          const sortedPhotos: GalleryPhoto[] = rawPhotos
            .slice()
            .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
            .map((p) => ({
              id: p.id,
              eventId: p.event_id,
              storagePath: p.storage_path,
              publicUrl: p.public_url,
              thumbnailPath: p.thumbnail_path ?? null,
              thumbnailUrl: p.thumbnail_url ?? p.public_url ?? null,
              caption: p.caption || row.event_name,
              altText: p.alt_text || row.event_name,
              width: p.width || 1600,
              height: p.height || 1000,
              sortOrder: p.sort_order ?? 0,
            }));

          return {
            id: row.id,
            branchSlug: (branchJoin?.slug || "krishnanagar") as BranchSlug,
            academicYear: row.academic_year,
            eventName: row.event_name,
            slug: row.slug,
            category: row.category as GalleryCategory,
            eventDate: row.event_date,
            description: row.description || "",
            coverPhotoUrl:
              row.cover_photo_url ||
              sortedPhotos[0]?.thumbnailUrl ||
              sortedPhotos[0]?.publicUrl ||
              null,
            showOnCentral: Boolean(row.show_on_central),
            isPublished: Boolean(row.is_published),
            photoCount: sortedPhotos.length,
            photos: sortedPhotos,
          };
        });

        return { events: mapped, usingFallback: false };
      }
    } catch {
      // Gracefully fall back to sample placeholder slots
    }
  }

  let events = SAMPLE_GALLERY_EVENTS;
  if (options.siteKey !== "central") {
    events = events.filter((e) => e.branchSlug === options.siteKey);
  } else if (options.featuredOnly) {
    events = events.filter((e) => e.showOnCentral);
  }

  return { events, usingFallback: true };
}

export async function loadNotices(siteKey: SiteKey): Promise<NoticeItem[]> {
  const supabase = getSupabaseServerClient();

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("notices")
        .select(
          `
          id,
          title,
          category,
          summary,
          attachment_url,
          published_date,
          branch_id,
          branches ( slug )
        `
        )
        .eq("is_published", true)
        .order("published_date", { ascending: false })
        .limit(20);

      if (!error && data && data.length > 0) {
        const mapped = data
          .map((row) => {
            const branchJoin = Array.isArray(row.branches)
              ? row.branches[0]
              : row.branches;
            const slug = (branchJoin?.slug ?? "central") as BranchSlug | "central";
            return {
              id: row.id,
              branchSlug: slug,
              title: row.title,
              category: row.category as NoticeCategory,
              summary: row.summary,
              attachmentUrl: row.attachment_url,
              publishedDate: row.published_date,
              dateLabel: new Intl.DateTimeFormat("en-IN", {
                day: "numeric",
                month: "short",
              }).format(new Date(`${row.published_date}T00:00:00`)),
            };
          })
          .filter(
            (n) =>
              siteKey === "central" ||
              n.branchSlug === "central" ||
              n.branchSlug === siteKey
          );

        if (mapped.length > 0) return mapped;
      }
    } catch {
      // Fall back to sample notices
    }
  }

  return getSampleNotices(siteKey);
}

export async function loadAchievements(
  branchSlug: BranchSlug
): Promise<AchievementItem[]> {
  const supabase = getSupabaseServerClient();

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("achievements")
        .select(
          `
          id,
          academic_year,
          category,
          title,
          subtitle,
          student_or_team,
          date_label,
          branches!inner ( slug )
        `
        )
        .eq("is_published", true)
        .eq("branches.slug", branchSlug)
        .order("academic_year", { ascending: false });

      if (!error && data && data.length > 0) {
        return data.map((row) => ({
          id: row.id,
          branchSlug,
          academicYear: row.academic_year,
          category: row.category as AchievementCategory,
          title: row.title,
          subtitle: row.subtitle,
          studentOrTeam: row.student_or_team,
          dateLabel: row.date_label,
        }));
      }
    } catch {
      // Fall back to sample achievements
    }
  }

  return getSampleAchievements(branchSlug);
}

export function getSampleNotices(siteKey: SiteKey): NoticeItem[] {
  return [
    {
      id: "nt-adm",
      branchSlug: "central",
      title: `Admissions Open for Academic Year ${SITE_CONFIG.activeAdmissionYear}`,
      dateLabel: "Admissions",
      category: "Admissions",
      summary:
        "Enquiry and campus visit requests are open for Nursery to Class 10 (TS SSC). Submit an enquiry online for a callback from your chosen campus office.",
    },
    {
      id: "nt-ssc",
      branchSlug: "central",
      title: `TS SSC Class 10 Age Eligibility Reminder (${SITE_CONFIG.ageCutoffs.sscBoard.date})`,
      dateLabel: "Circular",
      category: "Circular",
      summary: SITE_CONFIG.ageCutoffs.sscBoard.note,
    },
    {
      id: "nt-ptm",
      branchSlug: siteKey,
      title: `Parent-Teacher Interaction Schedule — AY ${SITE_CONFIG.currentAcademicYear}`,
      dateLabel: "Academic",
      category: "Academic",
      summary:
        "Confirmed term assessment PTM dates will be published here by the campus office.",
    },
  ];
}

export function getSampleAchievements(branchSlug: BranchSlug): AchievementItem[] {
  return [
    {
      id: `${branchSlug}-ach-1`,
      branchSlug,
      academicYear: SITE_CONFIG.currentAcademicYear,
      category: "TS SSC",
      title: "TS SSC Board Distinction Showcase",
      subtitle: "Verified Class 10 topper names & GPAs will appear here once approved by management.",
      dateLabel: `AY ${SITE_CONFIG.currentAcademicYear}`,
    },
    {
      id: `${branchSlug}-ach-2`,
      branchSlug,
      academicYear: SITE_CONFIG.currentAcademicYear,
      category: "Sports",
      title: "Inter-School Athletics & Games",
      subtitle: "District and zonal sports accolades slot — update with verified student records.",
      dateLabel: `AY ${SITE_CONFIG.currentAcademicYear}`,
    },
    {
      id: `${branchSlug}-ach-3`,
      branchSlug,
      academicYear: "2025-26",
      category: "TS SSC",
      title: "AY 2025-26 Board Results Archive",
      subtitle: "Historical academic year archive demonstrating clean Year filter switching.",
      dateLabel: "AY 2025-26",
    },
  ];
}

export function getSampleCareers(): CareerOpening[] {
  return [
    {
      id: "job-1",
      branchSlug: "krishnanagar",
      role: "High School Mathematics Teacher (TS SSC)",
      department: "Academics",
      type: "Full-time",
    },
    {
      id: "job-2",
      branchSlug: "kondapur",
      role: "Primary English & EVS Educator",
      department: "Primary Wing",
      type: "Full-time",
    },
    {
      id: "job-3",
      branchSlug: "central",
      role: "Front Office & Admissions Coordinator",
      department: "Administration",
      type: "Multiple Campuses",
    },
  ];
}

export function getBranchDisplayLabel(slug: BranchSlug | "central"): string {
  if (slug === "central") return "All Campuses";
  return ALL_BRANCHES.find((b) => b.slug === slug)?.branchName ?? slug;
}

/**
 * Loads fixed website slot photos from `site_photos` table.
 * - For a branch page: returns `{ [slotKey]: publicUrl }` for that branch.
 * - For the central page: returns both `central` slots AND each branch's
 *   `hero_exterior` keyed as `branch:{slug}:hero_exterior` for the switcher cards!
 */
export async function loadSitePhotos(
  scope: SiteKey
): Promise<Record<string, string>> {
  const supabase = getSupabaseServerClient();
  if (!supabase) return {};

  try {
    let query = supabase
      .from("site_photos")
      .select("scope, slot_key, public_url");

    if (scope !== "central") {
      query = query.eq("scope", scope);
    }

    const { data, error } = await query;
    if (error || !data) return {};

    const map: Record<string, string> = {};
    for (const row of data) {
      if (!row.public_url) continue;
      if (scope === "central") {
        if (row.scope === "central") {
          map[row.slot_key] = row.public_url;
        } else if (row.slot_key === "hero_exterior") {
          map[`branch:${row.scope}:hero_exterior`] = row.public_url;
        }
      } else {
        map[row.slot_key] = row.public_url;
      }
    }
    return map;
  } catch {
    return {};
  }
}
