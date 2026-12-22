"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import {
  ALL_BRANCHES,
  getBranchDirectionsHref,
  getPreviewPath,
  getSiteUrl,
  type BranchSlug,
} from "@/config/branches";
import { SITE_CONFIG } from "@/config/site";
import type { CareerOpening, GalleryEvent, NoticeItem } from "@/lib/types";
import { DevSwitcherBanner } from "@/components/DevSwitcherBanner";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { MobileStickyBar } from "@/components/MobileStickyBar";
import { EnquiryModal } from "@/components/EnquiryModal";
import { EnquiryForm } from "@/components/InlineEnquiryForm";
import { GalleryBrowser } from "@/components/GalleryBrowser";
import { PhotoPlaceholder } from "@/components/BrandMarks";

const HERO_SLIDES = [
  {
    id: "admissions",
    slotKey: "central_hero_1",
    tabLabel: `Admissions ${SITE_CONFIG.activeAdmissionYear}`,
    eyebrow: `Vidya Educational Society · Est. ${SITE_CONFIG.society.estYear}`,
    title: "Shaping Disciplined, Confident Learners Across 5 Hyderabad Campuses",
    subtitle: `Admissions enquiries are open for Academic Year ${SITE_CONFIG.activeAdmissionYear} at Sri Sai Ram High School (Nursery to Class X, Telangana State Board SSC).`,
    theme: "navy" as const,
    photoLabel: "Central Hero — Flagship Campus Panorama",
  },
  {
    id: "legacy",
    slotKey: "central_hero_2",
    tabLabel: "Legacy Since 1990",
    eyebrow: "Over Three Decades of Trust",
    title: "Founded in Krishna Nagar in 1990, Built on Academic Integrity",
    subtitle:
      "Every Sri Sai Ram High School campus follows a shared values-first framework rooted in clear teaching, close mentorship, and parent partnership.",
    theme: "teal" as const,
    photoLabel: "Heritage Hero — Students & Morning Assembly",
  },
  {
    id: "ssc",
    slotKey: "central_hero_3",
    tabLabel: "TS SSC Excellence",
    eyebrow: `${SITE_CONFIG.curriculum.boardFull} · ${SITE_CONFIG.curriculum.medium}`,
    title: "Strong State Board Foundations From Pre-Primary to Class X",
    subtitle:
      "Structured concept building, regular assessments, and balanced sports and cultural exposure prepare students for board success and life beyond school.",
    theme: "slate" as const,
    photoLabel: "Academics Hero — Classroom & Science Lab",
  },
];

export function CentralHome({
  featuredEvents,
  usingFallback,
  notices,
  careers,
  sitePhotos = {},
}: {
  featuredEvents: GalleryEvent[];
  usingFallback: boolean;
  notices: NoticeItem[];
  careers: CareerOpening[];
  sitePhotos?: Record<string, string>;
}) {
  const [heroIndex, setHeroIndex] = useState(0);
  const [selectedBranchSlug, setSelectedBranchSlug] = useState<BranchSlug>("krishnanagar");
  const [enquiryOpen, setEnquiryOpen] = useState(false);

  const slide = HERO_SLIDES[heroIndex] ?? HERO_SLIDES[0];
  const activeBranch =
    ALL_BRANCHES.find((b) => b.slug === selectedBranchSlug) ?? ALL_BRANCHES[0];

  const yearsSinceFounding = Math.max(
    35,
    new Date().getFullYear() - SITE_CONFIG.society.estYear
  );

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <DevSwitcherBanner activeSiteKey="central" />
      <SiteHeader siteKey="central" onOpenEnquiry={() => setEnquiryOpen(true)} />

      <main className="flex-1">
        {/* 1. Editorial Hero with Bottom Tab-Stepper (safe CSS layout — no cropped image text) */}
        <section className="relative overflow-hidden bg-navy-900 text-white">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 pt-12 pb-8 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:pt-16 lg:pb-12">
            <div className="lg:col-span-7">
              <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-gold-500/45 bg-navy-800 px-3.5 py-1.5 text-xs font-semibold text-gold-200">
                <span className="h-2 w-2 rounded-full bg-gold-400" aria-hidden="true" />
                {slide.eyebrow}
              </div>

              <h1 className="mt-5 font-display text-3xl font-extrabold leading-[1.12] tracking-tight text-white sm:text-4xl lg:text-5xl">
                {slide.title}
              </h1>

              <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/80 sm:text-lg">
                {slide.subtitle}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href="#branches"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-teal-600 px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700"
                >
                  Explore Our 5 Campuses
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={() => setEnquiryOpen(true)}
                  className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-white/30 bg-transparent px-6 text-sm font-semibold text-white transition hover:border-gold-400 hover:bg-white/10"
                >
                  Admissions Enquiry ({SITE_CONFIG.activeAdmissionYear})
                </button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="aspect-[16/11] w-full overflow-hidden rounded-2xl border border-gold-500/35 shadow-2xl">
                {sitePhotos[slide.slotKey] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={sitePhotos[slide.slotKey]}
                    alt={slide.photoLabel}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <PhotoPlaceholder
                    label={slide.photoLabel}
                    sublabel="Upload via /admin/photos"
                    theme={slide.theme}
                  />
                )}
              </div>
            </div>
          </div>

          {/* Clean Named Slide Stepper Bar */}
          <div className="border-t border-white/10 bg-navy-950/60">
            <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
              <div className="no-scrollbar flex flex-1 items-center gap-6 overflow-x-auto">
                {HERO_SLIDES.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setHeroIndex(idx)}
                    aria-current={idx === heroIndex ? "true" : undefined}
                    className={`group shrink-0 border-t-2 pt-2 text-left text-xs font-semibold transition ${
                      idx === heroIndex
                        ? "border-gold-400 text-white"
                        : "border-transparent text-white/55 hover:text-white/85"
                    }`}
                  >
                    {s.tabLabel}
                  </button>
                ))}
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setHeroIndex((i) => (i - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
                  }
                  aria-label="Previous highlight"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 text-white transition hover:border-gold-400 hover:bg-white/10"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setHeroIndex((i) => (i + 1) % HERO_SLIDES.length)}
                  aria-label="Next highlight"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 text-white transition hover:border-gold-400 hover:bg-white/10"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Founding Legacy Strip (Static real values — never 0+) */}
        <section id="legacy" className="border-b border-border-subtle bg-surface py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-6">
                <p className="text-xs font-semibold tracking-wider text-gold-600 uppercase">
                  Our Founding Legacy
                </p>
                <h2 className="mt-2 font-display text-2xl font-bold text-navy-900 sm:text-3xl lg:text-4xl">
                  Serving Hyderabad Families Since {SITE_CONFIG.society.estYear}
                </h2>
                <p className="mt-4 text-base leading-relaxed text-ink-600">
                  {SITE_CONFIG.society.name} began in {SITE_CONFIG.society.estYear} with the founding campus of{" "}
                  <strong className="text-navy-900">{SITE_CONFIG.schoolDisplayName}</strong> in Krishna Nagar. Today, our network spans five campuses united by one Telangana State Board (SSC) academic framework, disciplined mentorship, and transparent communication with parents.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 lg:col-span-6">
                {[
                  { value: String(SITE_CONFIG.society.estYear), label: "Year Founded (Krishna Nagar)" },
                  { value: `${yearsSinceFounding}+ Yrs`, label: "Educational Heritage" },
                  { value: "5", label: "Dedicated Hyderabad Campuses" },
                  { value: "TS SSC", label: "Nursery to Class X (English)" },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-border-subtle bg-canvas p-5"
                  >
                    <p className="font-display text-2xl font-extrabold text-navy-900 tabular-nums sm:text-3xl">
                      {stat.value}
                    </p>
                    <p className="mt-1 text-xs font-medium text-ink-600 sm:text-sm">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 3. Shared Founder Bio */}
        <section className="py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-center gap-10 rounded-3xl border border-border-subtle bg-surface p-6 shadow-xs sm:p-10 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <div className="relative mx-auto max-w-sm">
                  <div
                    className="absolute -inset-2 rounded-2xl border-2 border-gold-500/45"
                    aria-hidden="true"
                  />
                  <div className="relative aspect-[4/5] overflow-hidden rounded-xl">
                    {sitePhotos["founder_portrait"] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={sitePhotos["founder_portrait"]}
                        alt={SITE_CONFIG.society.founderName}
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <PhotoPlaceholder
                        label="Founder Portrait Slot"
                        sublabel="Upload via /admin/photos"
                        theme="navy"
                      />
                    )}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7">
                <p className="text-xs font-semibold tracking-wider text-gold-600 uppercase">
                  Leadership & Vision
                </p>
                <h2 className="mt-2 font-display text-2xl font-bold text-navy-900 sm:text-3xl">
                  {SITE_CONFIG.society.founderTitle}
                </h2>
                <p className="mt-1 text-sm font-semibold text-teal-700">
                  {SITE_CONFIG.society.founderName}
                </p>
                <div className="mt-5 border-l-4 border-gold-500 pl-5">
                  <p className="text-base leading-relaxed text-ink-700">
                    {SITE_CONFIG.society.founderBio}
                  </p>
                </div>
                <div className="mt-6 flex flex-wrap gap-3 text-xs font-semibold text-navy-900">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-100 px-3.5 py-1.5">
                    <ShieldCheck className="h-4 w-4 text-gold-600" aria-hidden="true" />
                    Values-Led Discipline
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-100 px-3.5 py-1.5 text-teal-700">
                    <GraduationCap className="h-4 w-4" aria-hidden="true" />
                    Consistent TS SSC Standards
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Interactive 5-Branch Switcher (Desktop split) + Responsive Cards (Mobile) */}
        <section
          id="branches"
          className="border-y border-border-subtle bg-subtle/60 py-16 sm:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wider text-gold-600 uppercase">
                Our School Network
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold text-navy-900 sm:text-3xl lg:text-4xl">
                Explore Our 5 Hyderabad Campuses
              </h2>
              <p className="mt-2 text-base text-ink-600">
                Select a campus to preview key details and open its dedicated branch website.
              </p>
            </div>

            {/* Desktop Split Switcher */}
            <div className="mt-10 hidden gap-8 lg:grid lg:grid-cols-12">
              <div className="space-y-2 lg:col-span-5" role="tablist" aria-label="Select campus">
                {ALL_BRANCHES.map((branch) => {
                  const isActive = branch.slug === selectedBranchSlug;
                  return (
                    <button
                      key={branch.slug}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setSelectedBranchSlug(branch.slug)}
                      className={`flex w-full items-center justify-between gap-4 rounded-xl border px-5 py-4 text-left transition ${
                        isActive
                          ? "border-navy-900 bg-navy-900 text-white shadow-md"
                          : "border-border-subtle bg-surface text-navy-900 hover:border-teal-600/50"
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-4">
                        <span
                          className={`font-display text-sm font-bold tabular-nums ${
                            isActive ? "text-gold-400" : "text-ink-600"
                          }`}
                        >
                          {branch.order}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-display text-base font-bold">
                            {branch.branchName}
                          </p>
                          <p
                            className={`truncate text-xs ${
                              isActive ? "text-white/75" : "text-ink-600"
                            }`}
                          >
                            {branch.locality}
                          </p>
                        </div>
                      </div>
                      {branch.estYear ? (
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tabular-nums ${
                            isActive
                              ? "bg-gold-500 text-navy-950"
                              : "bg-gold-100 text-navy-900"
                          }`}
                        >
                          Est. {branch.estYear}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>

              <div className="lg:col-span-7">
                <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-border-subtle bg-surface shadow-sm">
                  <div className="relative aspect-[16/8] w-full overflow-hidden">
                    {sitePhotos[`branch:${activeBranch.slug}:hero_exterior`] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={sitePhotos[`branch:${activeBranch.slug}:hero_exterior`]}
                        alt={`${SITE_CONFIG.schoolDisplayName} — ${activeBranch.branchName}`}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <PhotoPlaceholder
                        label={`${SITE_CONFIG.schoolDisplayName} — ${activeBranch.branchName}`}
                        sublabel={
                          activeBranch.estYear
                            ? `Est. ${activeBranch.estYear} · ${activeBranch.locality}`
                            : activeBranch.locality
                        }
                        theme="navy"
                      />
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-7">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold tracking-wider text-teal-700 uppercase">
                          {activeBranch.schoolName}
                        </p>
                        <h3 className="mt-1 font-display text-2xl font-bold text-navy-900">
                          {activeBranch.branchName} Campus
                        </h3>
                      </div>
                      {activeBranch.estYear ? (
                        <span className="rounded-full bg-gold-100 px-3 py-1 text-xs font-bold text-navy-900 tabular-nums">
                          Est. {activeBranch.estYear}
                        </span>
                      ) : null}
                    </div>

                    <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-ink-600">
                      <MapPin className="h-4 w-4 text-teal-600" aria-hidden="true" />
                      {activeBranch.address ?? activeBranch.locality}
                    </p>

                    <ul className="mt-4 space-y-1.5 text-sm text-ink-700">
                      {activeBranch.highlights.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-500" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-auto flex flex-wrap items-center gap-3 pt-6">
                      <Link
                        href={getPreviewPath(activeBranch.slug)}
                        className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-teal-600 px-6 text-sm font-semibold text-white transition hover:bg-teal-700"
                      >
                        Visit Campus Website
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                      <a
                        href={getBranchDirectionsHref(activeBranch)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-border-subtle px-5 text-sm font-semibold text-navy-900 transition hover:border-navy-900/40"
                      >
                        Google Maps
                      </a>
                      <span className="ml-auto text-[11px] font-medium text-ink-600">
                        Host: <code className="rounded bg-subtle px-1.5 py-0.5">{getSiteUrl(activeBranch.slug).replace(/^https?:\/\//, "")}</code>
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Mobile / Tablet 5-Branch Cards */}
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:hidden">
              {ALL_BRANCHES.map((branch) => (
                <article
                  key={branch.slug}
                  className="flex flex-col overflow-hidden rounded-2xl border border-border-subtle bg-surface"
                >
                  <div className="aspect-[16/9] w-full overflow-hidden">
                    {sitePhotos[`branch:${branch.slug}:hero_exterior`] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={sitePhotos[`branch:${branch.slug}:hero_exterior`]}
                        alt={branch.branchName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <PhotoPlaceholder
                        label={branch.branchName}
                        sublabel={branch.estYear ? `Est. ${branch.estYear}` : branch.locality}
                        theme="navy"
                        compact
                      />
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display text-lg font-bold text-navy-900">
                        {branch.branchName}
                      </h3>
                      {branch.estYear ? (
                        <span className="shrink-0 rounded-full bg-gold-100 px-2.5 py-0.5 text-[11px] font-semibold text-navy-900 tabular-nums">
                          Est. {branch.estYear}
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-1 text-xs text-ink-600">{branch.locality}</p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <Link
                        href={getPreviewPath(branch.slug)}
                        className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-full bg-teal-600 px-4 text-xs font-semibold text-white"
                      >
                        Visit Site
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                      <a
                        href={getBranchDirectionsHref(branch)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[40px] items-center justify-center rounded-full border border-border-subtle px-4 text-xs font-semibold text-navy-900"
                      >
                        Map
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 5. Combined Highlights Gallery */}
        <section className="py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-semibold tracking-wider text-gold-600 uppercase">
                  Life Across Campuses
                </p>
                <h2 className="mt-2 font-display text-2xl font-bold text-navy-900 sm:text-3xl lg:text-4xl">
                  Combined Highlights Gallery
                </h2>
              </div>
              <Link
                href={getPreviewPath("central", "/gallery")}
                className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-full border border-navy-900 px-5 text-sm font-semibold text-navy-900 transition hover:bg-navy-900 hover:text-white"
              >
                Explore All Albums
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <GalleryBrowser
              events={featuredEvents}
              siteKey="central"
              usingFallback={usingFallback}
              maxItems={6}
            />
          </div>
        </section>

        {/* 6. Central Notices & Careers */}
        <section
          id="notices"
          className="border-t border-border-subtle bg-surface py-16 sm:py-24"
        >
          <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
            {/* Notices */}
            <div>
              <div className="flex items-center gap-2.5">
                <Bell className="h-5 w-5 text-gold-600" aria-hidden="true" />
                <h2 className="font-display text-2xl font-bold text-navy-900">
                  Central Notices & Circulars
                </h2>
              </div>
              <div className="mt-6 space-y-4">
                {notices.map((notice) => (
                  <article
                    key={notice.id}
                    className="rounded-2xl border border-border-subtle bg-canvas p-5"
                  >
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-gold-100 px-2.5 py-0.5 text-[11px] font-semibold text-navy-900">
                        {notice.category}
                      </span>
                      <span className="text-xs text-ink-600">{notice.dateLabel}</span>
                    </div>
                    <h3 className="mt-2 font-display text-base font-bold text-navy-900">
                      {notice.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-600">
                      {notice.summary}
                    </p>
                  </article>
                ))}
              </div>
            </div>

            {/* Careers */}
            <div>
              <div className="flex items-center gap-2.5">
                <Briefcase className="h-5 w-5 text-teal-600" aria-hidden="true" />
                <h2 className="font-display text-2xl font-bold text-navy-900">
                  Careers Across Campuses
                </h2>
              </div>
              <p className="mt-2 text-sm text-ink-600">
                Sample openings layout — update with live HR roles before launch.
              </p>
              <div className="mt-4 space-y-3">
                {careers.map((job) => (
                  <div
                    key={job.id}
                    className="flex flex-col gap-3 rounded-2xl border border-border-subtle bg-canvas p-5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <h3 className="font-display text-base font-bold text-navy-900">
                        {job.role}
                      </h3>
                      <p className="mt-1 text-xs text-ink-600">
                        {job.department} · {job.type} ·{" "}
                        {job.branchSlug === "central"
                          ? "Multiple Campuses"
                          : ALL_BRANCHES.find((b) => b.slug === job.branchSlug)
                              ?.branchName ?? job.branchSlug}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setEnquiryOpen(true)}
                      className="inline-flex min-h-[38px] shrink-0 items-center justify-center rounded-full border border-teal-600 px-4 text-xs font-semibold text-teal-700 transition hover:bg-teal-600 hover:text-white"
                    >
                      Express Interest
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 7. Central Quick Enquiry */}
        <section className="py-16 sm:py-20">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <div className="rounded-3xl border border-border-subtle bg-surface p-6 shadow-sm sm:p-10">
              <p className="text-center text-xs font-semibold tracking-wider text-gold-600 uppercase">
                Admissions {SITE_CONFIG.activeAdmissionYear}
              </p>
              <h2 className="mt-2 text-center font-display text-2xl font-bold text-navy-900 sm:text-3xl">
                Not Sure Which Campus Fits Best?
              </h2>
              <p className="mx-auto mt-2 max-w-xl text-center text-sm text-ink-600">
                Choose your preferred branch below and our admissions team will follow up with visit details.
              </p>
              <div className="mt-7">
                <EnquiryForm
                  branchSlug="central"
                  branchDisplayName={`${SITE_CONFIG.society.name} (All Campuses)`}
                  source="central_form"
                  allowBranchSelection
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter siteKey="central" />
      <MobileStickyBar siteKey="central" onOpenEnquiry={() => setEnquiryOpen(true)} />
      <EnquiryModal
        open={enquiryOpen}
        onClose={() => setEnquiryOpen(false)}
        branchSlug="central"
        branchDisplayName={`${SITE_CONFIG.society.name} (All Campuses)`}
      />
    </div>
  );
}
