import type { BranchSlug } from "@/config/branches";

export type GalleryCategory =
  | "Academics"
  | "Cultural"
  | "Sports"
  | "Pre-Primary"
  | "Celebrations";

export const GALLERY_CATEGORIES: readonly GalleryCategory[] = [
  "Academics",
  "Cultural",
  "Sports",
  "Pre-Primary",
  "Celebrations",
];

export interface GalleryPhoto {
  id: string;
  eventId: string;
  storagePath: string | null;
  publicUrl: string | null;
  thumbnailPath?: string | null;
  thumbnailUrl?: string | null;
  caption: string;
  altText: string;
  width: number;
  height: number;
  sortOrder: number;
  placeholderTheme?: "navy" | "teal" | "gold" | "slate";
}

export interface GalleryEvent {
  id: string;
  branchSlug: BranchSlug;
  academicYear: string;
  eventName: string;
  slug: string;
  category: GalleryCategory;
  eventDate: string; // ISO YYYY-MM-DD
  description: string;
  coverPhotoUrl: string | null;
  /** Controlled strictly by super_admin via RLS + guard trigger */
  showOnCentral: boolean;
  isPublished?: boolean;
  photoCount: number;
  photos: GalleryPhoto[];
  placeholderTheme?: "navy" | "teal" | "gold" | "slate";
}

export type AchievementCategory = "TS SSC" | "Sports" | "Olympiad" | "Cultural";

export const ACHIEVEMENT_CATEGORIES: readonly AchievementCategory[] = [
  "TS SSC",
  "Sports",
  "Olympiad",
  "Cultural",
];

export interface AchievementItem {
  id: string;
  branchSlug: BranchSlug;
  academicYear: string;
  category: AchievementCategory;
  title: string;
  subtitle: string;
  studentOrTeam?: string | null;
  dateLabel: string;
  isPublished?: boolean;
}

export type NoticeCategory = "Admissions" | "Academic" | "Circular" | "Holiday";

export const NOTICE_CATEGORIES: readonly NoticeCategory[] = [
  "Admissions",
  "Academic",
  "Circular",
  "Holiday",
];

export interface NoticeItem {
  id: string;
  branchSlug: BranchSlug | "central";
  title: string;
  dateLabel: string;
  publishedDate?: string;
  category: NoticeCategory;
  summary: string;
  attachmentUrl?: string | null;
  isPublished?: boolean;
}

export interface CareerOpening {
  id: string;
  branchSlug: BranchSlug | "central";
  role: string;
  department: string;
  type: string;
}

export interface EnquiryPayload {
  branchSlug: BranchSlug | "central";
  branchName: string;
  admissionYear: string;
  studentName: string;
  parentName: string;
  phone: string;
  email?: string;
  grade: string;
  locality?: string;
  message?: string;
  source: "website_modal" | "inline_form" | "central_form";
  /** Honeypot — must stay empty */
  website?: string;
}

export const GRADE_OPTIONS = [
  "Nursery",
  "LKG / PP-I",
  "UKG / PP-II",
  "Class 1",
  "Class 2",
  "Class 3",
  "Class 4",
  "Class 5",
  "Class 6",
  "Class 7",
  "Class 8",
  "Class 9",
  "Class 10 (TS SSC)",
] as const;
