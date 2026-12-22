/**
 * Single source of truth for academic years, admission cycles, age-cutoff rules,
 * and Vidya Educational Society identity.
 *
 * Update values here once — every banner, FAQ, gallery default filter, form,
 * and footer reads from this file to prevent copy-paste drift across domains.
 */

export const SITE_CONFIG = {
  /** Primary display brand across all UI copy */
  schoolDisplayName: "Sri Sai Ram High School",

  /** Alternate spelling included ONLY in SEO meta descriptions / keywords */
  schoolSeoAlternateName: "Sri Sairam High School",

  /** Parent trust / society operating all 5 campuses */
  society: {
    name: "Vidya Educational Society",
    estYear: 1990 as const,
    tagline: "Values-Led Telangana State Board (SSC) Education Since 1990",
    founderName: "Founder & Chairman (Name to be updated)",
    founderTitle: "Founder, Vidya Educational Society",
    founderBio:
      "Founded in 1990 in Krishna Nagar, Hyderabad, Vidya Educational Society established Sri Sai Ram High School to deliver disciplined, accessible, and academically strong State Board education rooted in timeless values. Update this profile with verified biographical details before launch.",
    centralEmail: null as string | null,
    centralPhone: null as string | null,
    headOfficeAddress: null as string | null,
    socialLinks: {
      facebook: null as string | null,
      instagram: null as string | null,
      youtube: null as string | null,
      linkedin: null as string | null,
    },
  },

  /**
   * Separate constants for live content vs upcoming admissions:
   * - currentAcademicYear: default filter for Gallery events & Achievements
   * - activeAdmissionYear: Admissions Open banners, inquiry modals, and FAQs
   */
  currentAcademicYear: "2026-27",
  activeAdmissionYear: "2027-28",

  /**
   * Separate Telangana State Board age-cutoff constants (NO March 31 / Sept 30 mixing):
   * - sscBoardAgeCutoffDate: TS SSC Class 10 eligibility (14 completed years as of August 31)
   * - admissionAgeCutoffDate: provisional State Board Class 1 norm (5+ years as of June 1)
   */
  ageCutoffs: {
    sscBoard: {
      date: "August 31",
      minimumYearsForClass10: 14,
      note: "Per TS SSC Board eligibility norms, students should have completed 14 years as of August 31 of the examination year. Underage exceptions require special departmental permission.",
    },
    earlyEntry: {
      date: "June 1",
      provisional: true,
      note: "Exact Nursery to Class 1 cut-off dates are provisional under the State Board norm and should be confirmed with the respective campus office at the time of admission.",
      rows: [
        { grade: "Nursery", minAge: "2.5 – 3+ years", cutoffLabel: "June 1 (provisional)" },
        { grade: "LKG / PP-I", minAge: "3.5 – 4+ years", cutoffLabel: "June 1 (provisional)" },
        { grade: "UKG / PP-II", minAge: "4.5 – 5+ years", cutoffLabel: "June 1 (provisional)" },
        { grade: "Class 1", minAge: "5+ years", cutoffLabel: "June 1 (provisional)" },
        { grade: "Class 10 (TS SSC)", minAge: "14 completed years", cutoffLabel: "August 31" },
      ],
    },
  },

  curriculum: {
    boardShort: "TS SSC",
    boardFull: "Telangana State Board (SSC)",
    medium: "English Medium",
  },
} as const;

export function getCopyrightYear(): number {
  return new Date().getFullYear();
}

export function formatAcademicYearLabel(year: string): string {
  return `AY ${year}`;
}
