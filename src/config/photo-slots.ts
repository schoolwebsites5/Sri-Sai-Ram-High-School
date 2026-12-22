/**
 * Single source of truth for every fixed "Photo Slot" across the Central Society
 * website and all 5 Branch websites. Shared between `/admin/photos` and public pages.
 */

export interface PhotoSlotDefinition {
  slotKey: string;
  label: string;
  whereItAppears: string;
  aspectLabel: string;
  aspectClass: string;
  maxDimension: number;
}

export const CENTRAL_PHOTO_SLOTS: readonly PhotoSlotDefinition[] = [
  {
    slotKey: "central_hero_1",
    label: "Hero Slide 1 — Flagship Campus Panorama",
    whereItAppears: "Central Homepage top hero (Admissions slide)",
    aspectLabel: "Landscape 16:11 (recommended 1600×1100)",
    aspectClass: "aspect-[16/11]",
    maxDimension: 1600,
  },
  {
    slotKey: "central_hero_2",
    label: "Hero Slide 2 — Morning Assembly / Students",
    whereItAppears: "Central Homepage top hero (Legacy Since 1990 slide)",
    aspectLabel: "Landscape 16:11 (recommended 1600×1100)",
    aspectClass: "aspect-[16/11]",
    maxDimension: 1600,
  },
  {
    slotKey: "central_hero_3",
    label: "Hero Slide 3 — Classroom & Science Lab",
    whereItAppears: "Central Homepage top hero (TS SSC Excellence slide)",
    aspectLabel: "Landscape 16:11 (recommended 1600×1100)",
    aspectClass: "aspect-[16/11]",
    maxDimension: 1600,
  },
  {
    slotKey: "founder_portrait",
    label: "Founder Portrait",
    whereItAppears: "Central Homepage — Leadership & Vision section",
    aspectLabel: "Portrait 4:5 (recommended 800×1000)",
    aspectClass: "aspect-[4/5]",
    maxDimension: 1000,
  },
];

export const BRANCH_PHOTO_SLOTS: readonly PhotoSlotDefinition[] = [
  {
    slotKey: "hero_exterior",
    label: "Campus Exterior Hero",
    whereItAppears:
      "Branch Homepage hero banner AND Central Society 5-branch switcher card",
    aspectLabel: "Landscape 16:11 (recommended 1600×1100)",
    aspectClass: "aspect-[16/11]",
    maxDimension: 1600,
  },
  {
    slotKey: "facility_classrooms",
    label: "Bright Classrooms",
    whereItAppears: "Branch Homepage — Learning Facilities (Card 1)",
    aspectLabel: "Landscape 4:3 (recommended 1200×900)",
    aspectClass: "aspect-[4/3]",
    maxDimension: 1200,
  },
  {
    slotKey: "facility_labs",
    label: "Science & Computer Labs",
    whereItAppears: "Branch Homepage — Learning Facilities (Card 2)",
    aspectLabel: "Landscape 4:3 (recommended 1200×900)",
    aspectClass: "aspect-[4/3]",
    maxDimension: 1200,
  },
  {
    slotKey: "facility_library",
    label: "Library & Reading Corner",
    whereItAppears: "Branch Homepage — Learning Facilities (Card 3)",
    aspectLabel: "Landscape 4:3 (recommended 1200×900)",
    aspectClass: "aspect-[4/3]",
    maxDimension: 1200,
  },
  {
    slotKey: "facility_ground",
    label: "Sports & Assembly Ground",
    whereItAppears: "Branch Homepage — Learning Facilities (Card 4)",
    aspectLabel: "Landscape 4:3 (recommended 1200×900)",
    aspectClass: "aspect-[4/3]",
    maxDimension: 1200,
  },
  {
    slotKey: "principal_portrait",
    label: "Principal Portrait",
    whereItAppears: "Branch Homepage — Principal's Message section",
    aspectLabel: "Portrait 4:5 (recommended 800×1000)",
    aspectClass: "aspect-[4/5]",
    maxDimension: 1000,
  },
];

export function getSlotsForScope(scope: string): readonly PhotoSlotDefinition[] {
  return scope === "central" ? CENTRAL_PHOTO_SLOTS : BRANCH_PHOTO_SLOTS;
}

export function isValidSlotForScope(scope: string, slotKey: string): boolean {
  return getSlotsForScope(scope).some((s) => s.slotKey === slotKey);
}
