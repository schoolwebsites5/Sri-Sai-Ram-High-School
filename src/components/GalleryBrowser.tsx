"use client";

import { useMemo, useState } from "react";
import { Calendar, Images, RotateCcw } from "lucide-react";
import { ALL_BRANCHES, type BranchSlug, type SiteKey } from "@/config/branches";
import { SITE_CONFIG } from "@/config/site";
import type { GalleryCategory, GalleryEvent } from "@/lib/types";
import { PhotoPlaceholder } from "@/components/BrandMarks";
import { GalleryLightbox } from "@/components/GalleryLightbox";

function formatEventDate(iso: string): string {
  const date = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

/**
 * Year → Event Name Gallery browser.
 * - Defaults to "All / Latest Events" (never a disabled or empty month dropdown).
 * - Only displays Academic Year / Category / Branch chips that actually have ≥ 1 event.
 * - Opens a full-screen swipeable lightbox on album click.
 */
export function GalleryBrowser({
  events,
  siteKey,
  usingFallback,
  showBranchFilter = false,
  maxItems,
}: {
  events: GalleryEvent[];
  siteKey: SiteKey;
  usingFallback: boolean;
  showBranchFilter?: boolean;
  maxItems?: number;
}) {
  const [selectedYear, setSelectedYear] = useState<string>("all");
  const [selectedCategory, setSelectedCategory] = useState<GalleryCategory | "all">("all");
  const [selectedBranch, setSelectedBranch] = useState<BranchSlug | "all">("all");
  const [activeEvent, setActiveEvent] = useState<GalleryEvent | null>(null);

  const sortedEvents = useMemo(
    () =>
      events
        .slice()
        .sort((a, b) => (a.eventDate < b.eventDate ? 1 : -1)),
    [events]
  );

  // Only list years that exist in published events (newest first)
  const availableYears = useMemo(() => {
    const years = Array.from(new Set(sortedEvents.map((e) => e.academicYear)));
    return years.sort((a, b) => (a < b ? 1 : -1));
  }, [sortedEvents]);

  const yearScoped = useMemo(
    () =>
      sortedEvents.filter((e) => {
        if (selectedYear !== "all" && e.academicYear !== selectedYear) return false;
        if (selectedBranch !== "all" && e.branchSlug !== selectedBranch) return false;
        return true;
      }),
    [sortedEvents, selectedYear, selectedBranch]
  );

  // Hide empty categories dynamically so parents never hit dead filter tabs
  const availableCategories = useMemo(
    () => Array.from(new Set(yearScoped.map((e) => e.category))),
    [yearScoped]
  );

  const availableBranches = useMemo(
    () => Array.from(new Set(sortedEvents.map((e) => e.branchSlug))),
    [sortedEvents]
  );

  const filtered = useMemo(() => {
    const list = yearScoped.filter(
      (e) => selectedCategory === "all" || e.category === selectedCategory
    );
    return maxItems ? list.slice(0, maxItems) : list;
  }, [yearScoped, selectedCategory, maxItems]);

  const hasFilters =
    selectedYear !== "all" || selectedCategory !== "all" || selectedBranch !== "all";

  return (
    <div className="space-y-6">
      {usingFallback ? (
        <div className="rounded-xl border border-gold-500/40 bg-gold-100/70 px-4 py-3 text-xs leading-relaxed text-navy-900 sm:text-sm">
          <strong>Preview Mode:</strong> Showing labeled geometric album slots until Supabase env variables are connected and campus photos are uploaded via{" "}
          <a href="/admin/gallery" className="font-semibold text-teal-700 underline underline-offset-2">
            /admin/gallery
          </a>
          . No third-party or reference images are used.
        </div>
      ) : null}

      {/* Filter Bar — wrapped in semantic <search>, zero disabled dropdowns */}
      {!maxItems ? (
        <search aria-label="Filter gallery albums" className="space-y-3 rounded-2xl border border-border-subtle bg-surface p-4 sm:p-5">
          {/* Academic Year tabs */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-semibold tracking-wide text-ink-600 uppercase">
              Academic Year
            </span>
            <button
              type="button"
              onClick={() => {
                setSelectedYear("all");
                setSelectedCategory("all");
              }}
              aria-pressed={selectedYear === "all"}
              className={`min-h-[38px] rounded-full px-4 text-xs font-semibold transition ${
                selectedYear === "all"
                  ? "bg-navy-900 text-white"
                  : "border border-border-subtle bg-canvas text-ink-700 hover:border-navy-900/40"
              }`}
            >
              All / Latest Events
            </button>
            {availableYears.map((yr) => (
              <button
                key={yr}
                type="button"
                onClick={() => {
                  setSelectedYear(yr);
                  setSelectedCategory("all");
                }}
                aria-pressed={selectedYear === yr}
                className={`min-h-[38px] rounded-full px-4 text-xs font-semibold tabular-nums transition ${
                  selectedYear === yr
                    ? "bg-teal-600 text-white"
                    : "border border-border-subtle bg-canvas text-ink-700 hover:border-teal-600/50"
                }`}
              >
                AY {yr}
                {yr === SITE_CONFIG.currentAcademicYear ? " (Current)" : ""}
              </button>
            ))}

            {hasFilters ? (
              <button
                type="button"
                onClick={() => {
                  setSelectedYear("all");
                  setSelectedCategory("all");
                  setSelectedBranch("all");
                }}
                className="ml-auto inline-flex min-h-[34px] items-center gap-1 rounded-full px-3 text-xs font-semibold text-teal-700 hover:bg-teal-100/60"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset
              </button>
            ) : null}
          </div>

          {/* Optional Category & Branch Chips */}
          {availableCategories.length > 1 || (showBranchFilter && availableBranches.length > 1) ? (
            <div className="flex flex-wrap items-center gap-2 border-t border-border-subtle pt-3">
              {availableCategories.length > 1 ? (
                <>
                  <span className="mr-1 text-xs font-semibold tracking-wide text-ink-600 uppercase">
                    Category
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedCategory("all")}
                    aria-pressed={selectedCategory === "all"}
                    className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                      selectedCategory === "all"
                        ? "bg-gold-100 text-navy-900 ring-1 ring-gold-500/60"
                        : "bg-subtle text-ink-700 hover:bg-gold-100/60"
                    }`}
                  >
                    All
                  </button>
                  {availableCategories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      aria-pressed={selectedCategory === cat}
                      className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                        selectedCategory === cat
                          ? "bg-gold-100 text-navy-900 ring-1 ring-gold-500/60"
                          : "bg-subtle text-ink-700 hover:bg-gold-100/60"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </>
              ) : null}

              {showBranchFilter && availableBranches.length > 1 ? (
                <div className="flex flex-wrap items-center gap-1.5 sm:ml-auto">
                  <span className="mr-1 text-xs font-semibold tracking-wide text-ink-600 uppercase">
                    Campus
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedBranch("all")}
                    aria-pressed={selectedBranch === "all"}
                    className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                      selectedBranch === "all"
                        ? "bg-navy-900 text-white"
                        : "bg-subtle text-ink-700 hover:bg-navy-900/10"
                    }`}
                  >
                    All
                  </button>
                  {availableBranches.map((slug) => {
                    const b = ALL_BRANCHES.find((item) => item.slug === slug);
                    return (
                      <button
                        key={slug}
                        type="button"
                        onClick={() => setSelectedBranch(slug)}
                        aria-pressed={selectedBranch === slug}
                        className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                          selectedBranch === slug
                            ? "bg-navy-900 text-white"
                            : "bg-subtle text-ink-700 hover:bg-navy-900/10"
                        }`}
                      >
                        {b?.shortName ?? slug}
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </div>
          ) : null}
        </search>
      ) : null}

      {/* Album Grid or Clean Empty State */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border-subtle bg-surface px-6 py-14 text-center">
          <Images className="mx-auto h-10 w-10 text-ink-600/60" aria-hidden="true" />
          <h3 className="mt-3 font-display text-lg font-bold text-navy-900">
            No event albums published yet
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-ink-600">
            {hasFilters
              ? "Try switching back to All / Latest Events to browse available campus albums."
              : "Upload the first campus event album via /admin/gallery to populate this showcase."}
          </p>
          {hasFilters ? (
            <button
              type="button"
              onClick={() => {
                setSelectedYear("all");
                setSelectedCategory("all");
                setSelectedBranch("all");
              }}
              className="mt-5 inline-flex min-h-[42px] items-center justify-center rounded-full bg-teal-600 px-5 text-sm font-semibold text-white hover:bg-teal-700"
            >
              Show All / Latest Events
            </button>
          ) : null}
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((event) => {
            const branchName =
              ALL_BRANCHES.find((b) => b.slug === event.branchSlug)?.shortName ??
              event.branchSlug;
            return (
              <button
                key={event.id}
                type="button"
                onClick={() => setActiveEvent(event)}
                className="group flex flex-col overflow-hidden rounded-2xl border border-border-subtle bg-surface text-left transition hover:-translate-y-0.5 hover:border-teal-600/40 hover:shadow-lg"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-subtle">
                  {event.coverPhotoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={event.coverPhotoUrl}
                      alt={event.eventName}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <PhotoPlaceholder
                      label={event.eventName}
                      sublabel={`${branchName} Campus · AY ${event.academicYear}`}
                      theme={event.placeholderTheme ?? "navy"}
                    />
                  )}

                  {/* Photo Count Badge */}
                  <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-navy-900/90 px-2.5 py-1 text-[11px] font-semibold text-white tabular-nums backdrop-blur-xs">
                    <Images className="h-3.5 w-3.5 text-gold-400" aria-hidden="true" />
                    {event.photoCount} {event.photoCount === 1 ? "photo" : "photos"}
                  </span>

                  {/* Category Badge */}
                  <span className="absolute top-3 left-3 rounded-full bg-gold-100/95 px-2.5 py-0.5 text-[11px] font-semibold text-navy-900">
                    {event.category}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-2 text-xs text-ink-600 tabular-nums">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-teal-600" aria-hidden="true" />
                      {formatEventDate(event.eventDate)}
                    </span>
                    <span className="font-semibold text-navy-900">
                      {siteKey === "central" ? branchName : `AY ${event.academicYear}`}
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-base font-bold text-navy-900 transition group-hover:text-teal-700 sm:text-lg">
                    {event.eventName}
                  </h3>
                  {event.description ? (
                    <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-ink-600">
                      {event.description}
                    </p>
                  ) : null}
                  <span className="mt-auto pt-4 text-xs font-semibold text-teal-700">
                    Open album viewer →
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      <GalleryLightbox
        key={activeEvent?.id ?? "closed"}
        event={activeEvent}
        onClose={() => setActiveEvent(null)}
      />
    </div>
  );
}
