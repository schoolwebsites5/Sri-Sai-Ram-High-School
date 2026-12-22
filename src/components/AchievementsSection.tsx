"use client";

import { useMemo, useState } from "react";
import { Award, Medal, Trophy } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import type { AchievementCategory, AchievementItem } from "@/lib/types";

/**
 * Achievements grouped by Academic Year.
 * Defaults to currentAcademicYear (or All if empty) and dynamically hides
 * categories with zero records so parents never hit an empty tab.
 */
export function AchievementsSection({
  items,
  branchName,
}: {
  items: AchievementItem[];
  branchName: string;
}) {
  const hasCurrentYear = items.some(
    (i) => i.academicYear === SITE_CONFIG.currentAcademicYear
  );
  const [selectedYear, setSelectedYear] = useState<string>(
    hasCurrentYear ? SITE_CONFIG.currentAcademicYear : "all"
  );
  const [selectedCategory, setSelectedCategory] = useState<AchievementCategory | "all">("all");

  const availableYears = useMemo(
    () =>
      Array.from(new Set(items.map((i) => i.academicYear))).sort((a, b) =>
        a < b ? 1 : -1
      ),
    [items]
  );

  const yearFiltered = useMemo(
    () =>
      selectedYear === "all"
        ? items
        : items.filter((i) => i.academicYear === selectedYear),
    [items, selectedYear]
  );

  const availableCategories = useMemo(
    () => Array.from(new Set(yearFiltered.map((i) => i.category))),
    [yearFiltered]
  );

  const visibleItems = useMemo(
    () =>
      selectedCategory === "all"
        ? yearFiltered
        : yearFiltered.filter((i) => i.category === selectedCategory),
    [yearFiltered, selectedCategory]
  );

  return (
    <section
      id="achievements"
      className="border-y border-border-subtle bg-surface py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-wider text-gold-600 uppercase">
              Student Milestones
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold text-navy-900 sm:text-3xl lg:text-4xl">
              Achievements at {branchName}
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-600 sm:text-base">
              Browse verified board distinctions, sports medals, and academic honors grouped by academic year.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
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
              All Years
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
              </button>
            ))}
          </div>
        </div>

        {/* Hide empty category pills automatically */}
        {availableCategories.length > 1 ? (
          <div className="mt-6 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              aria-pressed={selectedCategory === "all"}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                selectedCategory === "all"
                  ? "bg-gold-100 text-navy-900 ring-1 ring-gold-500/60"
                  : "bg-subtle text-ink-700 hover:bg-gold-100/60"
              }`}
            >
              All Categories
            </button>
            {availableCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                aria-pressed={selectedCategory === cat}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  selectedCategory === cat
                    ? "bg-gold-100 text-navy-900 ring-1 ring-gold-500/60"
                    : "bg-subtle text-ink-700 hover:bg-gold-100/60"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        ) : null}

        {visibleItems.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-border-subtle bg-canvas px-6 py-12 text-center">
            <Trophy className="mx-auto h-9 w-9 text-ink-600/60" aria-hidden="true" />
            <p className="mt-3 font-display text-base font-bold text-navy-900">
              Achievements for this selection will be updated soon.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visibleItems.map((item) => {
              const Icon =
                item.category === "Sports"
                  ? Trophy
                  : item.category === "TS SSC"
                  ? Award
                  : Medal;
              return (
                <article
                  key={item.id}
                  className="flex flex-col rounded-2xl border border-border-subtle bg-canvas p-6 transition hover:border-gold-500/50 hover:shadow-md"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-navy-900 text-gold-400">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="rounded-full bg-gold-100 px-3 py-1 text-[11px] font-semibold text-navy-900 tabular-nums">
                      {item.category} · {item.dateLabel}
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold text-navy-900">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-600">
                    {item.subtitle}
                  </p>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
