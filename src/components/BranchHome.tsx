"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  Bell,
  BookOpen,
  CheckSquare,
  ChevronDown,
  FlaskConical,
  HeartHandshake,
  MapPin,
  Quote,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
} from "lucide-react";
import {
  getBranchDirectionsHref,
  getPreviewPath,
  type BranchRecord,
} from "@/config/branches";
import { SITE_CONFIG } from "@/config/site";
import type { AchievementItem, GalleryEvent, NoticeItem } from "@/lib/types";
import { DevSwitcherBanner } from "@/components/DevSwitcherBanner";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { MobileStickyBar } from "@/components/MobileStickyBar";
import { EnquiryModal } from "@/components/EnquiryModal";
import { EnquiryForm } from "@/components/InlineEnquiryForm";
import { AchievementsSection } from "@/components/AchievementsSection";
import { GalleryBrowser } from "@/components/GalleryBrowser";
import { PhotoPlaceholder } from "@/components/BrandMarks";

const WHY_CHOOSE_ITEMS = [
  {
    icon: BookOpen,
    title: "Structured TS SSC Mastery",
    description:
      "Clear State Board lesson pacing from foundational years through Class X board preparation.",
  },
  {
    icon: Users,
    title: "Attentive Faculty Mentorship",
    description:
      "Focused classroom guidance that helps every student clarify doubts and stay confident.",
  },
  {
    icon: HeartHandshake,
    title: "Values & Respect First",
    description:
      "A calm, disciplined school environment built on responsibility, kindness, and character.",
  },
  {
    icon: ShieldCheck,
    title: "Transparent Parent Updates",
    description:
      "Regular assessment reviews, open communication, and dated notices you can rely on.",
  },
];

const FACILITY_ITEMS = [
  {
    slotKey: "facility_classrooms",
    title: "Bright Classrooms",
    caption: "Focused learning spaces arranged for clear visibility and student engagement.",
    theme: "navy" as const,
  },
  {
    slotKey: "facility_labs",
    title: "Science & Computer Labs",
    caption: "Hands-on demonstrations supporting core Telangana State Board concepts.",
    theme: "teal" as const,
  },
  {
    slotKey: "facility_library",
    title: "Library & Reading Corner",
    caption: "Age-appropriate books fostering comprehension, curiosity, and study habits.",
    theme: "gold" as const,
  },
  {
    slotKey: "facility_ground",
    title: "Sports & Assembly Ground",
    caption: "Daily physical activity, games, and whole-school cultural celebrations.",
    theme: "slate" as const,
  },
];

const ACADEMIC_STAGES = [
  {
    stage: "Pre-Primary",
    grades: "Nursery, LKG & UKG",
    focus:
      "Play-led readiness focusing on phonics, early numeracy, motor skills, stories, and joyful school routines.",
  },
  {
    stage: "Primary School",
    grades: "Classes 1 to 5",
    focus:
      "Strong grounding in English communication, mathematics, EVS, second languages, and curious exploration.",
  },
  {
    stage: "Middle School",
    grades: "Classes 6 to 8",
    focus:
      "Conceptual depth across Mathematics, Science, Social Studies, languages, and guided project work.",
  },
  {
    stage: "High School (SSC)",
    grades: "Classes 9 & 10",
    focus:
      "Focused Telangana State Board (SSC) exam preparation, regular revision tests, and calm board readiness.",
  },
];

const ADMISSION_DOCUMENTS = [
  "Original & copy of student Birth Certificate",
  "Transfer Certificate (TC) from previous school (for Class 2 and above)",
  "Previous academic year report card / progress record",
  "Student & parent Aadhaar card copies",
  "Recent passport-size photographs of the student and parents",
  "Address proof copy (for campus office records)",
];

const PARENT_VOICES = [
  {
    quote:
      "Replace with verified parent testimonial praising classroom discipline, teacher care, and communication at this campus.",
    author: "Parent Testimonial Slot 01",
    meta: "Parent of Primary Student",
  },
  {
    quote:
      "Replace with verified parent or alumnus quote highlighting TS SSC academic preparation and confidence.",
    author: "Parent / Alumni Slot 02",
    meta: "TS SSC Family",
  },
  {
    quote:
      "Replace with verified feedback about school celebrations, safety, and approachability of campus leadership.",
    author: "Parent Testimonial Slot 03",
    meta: "Middle School Parent",
  },
];

export function BranchHome({
  branch,
  events,
  usingFallback,
  notices,
  achievements,
  sitePhotos = {},
}: {
  branch: BranchRecord;
  events: GalleryEvent[];
  usingFallback: boolean;
  notices: NoticeItem[];
  achievements: AchievementItem[];
  sitePhotos?: Record<string, string>;
}) {
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const fullBranchTitle = `${branch.schoolName} — ${branch.branchName}`;

  const localFaqs = [
    {
      q: `Are admissions open for Academic Year ${SITE_CONFIG.activeAdmissionYear} at the ${branch.branchName} campus?`,
      a: `Yes. Admission enquiries for AY ${SITE_CONFIG.activeAdmissionYear} are open for ${branch.gradesOffered}. Submit the enquiry form on this page for a callback and campus visit schedule.`,
    },
    {
      q: "Which board and medium of instruction does this campus follow?",
      a: `${fullBranchTitle} follows the ${SITE_CONFIG.curriculum.boardFull} curriculum in ${SITE_CONFIG.curriculum.medium}.`,
    },
    {
      q: "What is the age eligibility norm for Class 1 and TS SSC Class 10?",
      a: `For early entry (Nursery to Class 1), the provisional State Board norm uses ${SITE_CONFIG.ageCutoffs.earlyEntry.date} (5+ years for Class 1) — please confirm the exact cut-off with the ${branch.branchName} campus office. For TS SSC Class 10 examinations, students must have completed ${SITE_CONFIG.ageCutoffs.sscBoard.minimumYearsForClass10} years as of ${SITE_CONFIG.ageCutoffs.sscBoard.date}; underage exceptions require special permission.`,
    },
    {
      q: "Which documents should we carry for admission verification?",
      a: "Please bring the student's Birth Certificate, previous report card, Transfer Certificate (for Class 2+), Aadhaar copies, address proof, and recent passport-size photographs.",
    },
    {
      q: `How do I schedule a campus visit to ${branch.branchName}?`,
      a: `Click "Enquire Now" or use the inline campus-visit form in the Admissions section. You can also open Google Maps directly from the Campus Location section below.`,
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <DevSwitcherBanner activeSiteKey={branch.slug} />
      <SiteHeader
        siteKey={branch.slug}
        branch={branch}
        onOpenEnquiry={() => setEnquiryOpen(true)}
      />

      <main className="flex-1">
        {/* 1. Dynamic Branch Hero + Conditional Est. Year Badge */}
        <section className="relative overflow-hidden bg-navy-900 text-white">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-16">
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2">
                {branch.estYear ? (
                  <span className="rounded-full bg-gold-500 px-3 py-1 text-xs font-bold text-navy-950 tabular-nums">
                    Est. {branch.estYear}
                  </span>
                ) : null}
                <span className="rounded-full border border-white/25 bg-navy-800 px-3 py-1 text-xs font-semibold text-gold-200 tabular-nums">
                  Admissions Open · AY {SITE_CONFIG.activeAdmissionYear}
                </span>
              </div>

              <h1 className="mt-5 font-display text-3xl font-extrabold leading-[1.12] tracking-tight sm:text-4xl lg:text-5xl">
                {branch.schoolName}
                <span className="mt-1 block text-gold-400">
                  {branch.branchName}
                </span>
              </h1>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
                {branch.gradesOffered} · A proud campus of {SITE_CONFIG.society.name} (Est. {SITE_CONFIG.society.estYear}), delivering values-led {SITE_CONFIG.curriculum.boardFull} education in {branch.locality}.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setEnquiryOpen(true)}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-teal-600 px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700"
                >
                  Enquire for {branch.shortName}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <a
                  href="#admissions"
                  className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-white/30 px-6 text-sm font-semibold text-white transition hover:border-gold-400 hover:bg-white/10"
                >
                  Admissions & Age Criteria
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="aspect-[16/11] w-full overflow-hidden rounded-2xl border border-gold-500/35 shadow-2xl">
                {sitePhotos["hero_exterior"] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={sitePhotos["hero_exterior"]}
                    alt={`${branch.schoolName} — ${branch.branchName} campus exterior`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <PhotoPlaceholder
                    label={`${branch.branchName} Campus Exterior`}
                    sublabel="Upload via /admin/photos"
                    theme="teal"
                  />
                )}
              </div>
            </div>
          </div>
        </section>

        {/* 2. Calm Notice Board Ticker (pauses on hover, honors reduced motion) */}
        <div
          aria-label="Campus notice ticker"
          className="overflow-hidden border-b border-gold-500/30 bg-gold-100 py-2.5 text-navy-900"
        >
          <div className="animate-notice-marquee items-center gap-10 px-4">
            {[...notices, ...notices].map((notice, idx) => (
              <a
                key={`${notice.id}-${idx}`}
                href="#admissions"
                className="inline-flex shrink-0 items-center gap-2 text-xs font-semibold sm:text-sm"
              >
                <Bell className="h-3.5 w-3.5 text-gold-600" aria-hidden="true" />
                <span className="rounded bg-navy-900 px-1.5 py-0.5 text-[10px] font-bold text-gold-200 uppercase">
                  {notice.dateLabel}
                </span>
                <span>{notice.title}</span>
              </a>
            ))}
          </div>
        </div>

        {/* 3. Why Choose Us */}
        <section id="why-us" className="py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wider text-gold-600 uppercase">
                Why Families Trust Us
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold text-navy-900 sm:text-3xl lg:text-4xl">
                Why Choose {branch.shortName} Campus
              </h2>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {WHY_CHOOSE_ITEMS.map(({ icon: Icon, title, description }) => (
                <article
                  key={title}
                  className="rounded-2xl border border-border-subtle bg-surface p-6 transition hover:border-teal-600/40 hover:shadow-sm"
                >
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-teal-100 text-teal-700">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 font-display text-lg font-bold text-navy-900">
                    {title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-600">
                    {description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 4. Facilities */}
        <section className="border-y border-border-subtle bg-surface py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wider text-gold-600 uppercase">
                Campus Environment
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold text-navy-900 sm:text-3xl lg:text-4xl">
                Learning Facilities
              </h2>
              <p className="mt-2 text-sm text-ink-600 sm:text-base">
                Clean placeholder cards ready for verified campus photography of {branch.branchName}.
              </p>
            </div>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {FACILITY_ITEMS.map((item) => (
                <article
                  key={item.title}
                  className="overflow-hidden rounded-2xl border border-border-subtle bg-canvas"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden">
                    {sitePhotos[item.slotKey] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={sitePhotos[item.slotKey]}
                        alt={`${item.title} — ${branch.branchName}`}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <PhotoPlaceholder
                        label={item.title}
                        sublabel="Upload via /admin/photos"
                        theme={item.theme}
                        compact
                      />
                    )}
                  </div>
                  <div className="p-5">
                    <h3 className="font-display text-base font-bold text-navy-900">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-600">
                      {item.caption}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 5. Telangana State Board (SSC) Academics */}
        <section id="academics" className="bg-navy-900 py-16 text-white sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold tracking-wider text-gold-400 uppercase">
                  {SITE_CONFIG.curriculum.boardFull} · {SITE_CONFIG.curriculum.medium}
                </p>
                <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl lg:text-4xl">
                  Academic Journey from Nursery to Class X
                </h2>
              </div>
              <span className="inline-flex w-fit items-center gap-2 rounded-full border border-gold-500/45 bg-navy-800 px-4 py-1.5 text-xs font-semibold text-gold-200">
                <FlaskConical className="h-4 w-4 text-gold-400" aria-hidden="true" />
                Concept-First Pedagogy
              </span>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {ACADEMIC_STAGES.map((stage, idx) => (
                <article
                  key={stage.stage}
                  className="flex flex-col rounded-2xl border border-white/12 bg-navy-800/80 p-6"
                >
                  <span className="font-display text-xs font-bold tracking-wider text-gold-400 tabular-nums uppercase">
                    Stage 0{idx + 1}
                  </span>
                  <h3 className="mt-2 font-display text-xl font-bold text-white">
                    {stage.stage}
                  </h3>
                  <p className="mt-1 text-xs font-semibold text-teal-100">
                    {stage.grades}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-white/75">
                    {stage.focus}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 6. Principal's Message */}
        <section className="py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-center gap-10 rounded-3xl border border-border-subtle bg-surface p-6 sm:p-10 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <div className="mx-auto aspect-[4/5] max-w-xs overflow-hidden rounded-2xl border border-gold-500/40">
                  {sitePhotos["principal_portrait"] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={sitePhotos["principal_portrait"]}
                      alt={branch.principal.name ?? `${branch.shortName} Principal`}
                      className="h-full w-full object-cover object-top"
                    />
                  ) : (
                    <PhotoPlaceholder
                      label={`${branch.shortName} Principal Portrait`}
                      sublabel="Upload via /admin/photos"
                      theme="navy"
                      compact
                    />
                  )}
                </div>
              </div>
              <div className="lg:col-span-8">
                <p className="text-xs font-semibold tracking-wider text-gold-600 uppercase">
                  Campus Leadership
                </p>
                <h2 className="mt-2 font-display text-2xl font-bold text-navy-900 sm:text-3xl">
                  Principal&apos;s Message
                </h2>
                <p className="mt-1 text-sm font-semibold text-teal-700">
                  {branch.principal.name ?? "Principal Name (To be confirmed)"} ·{" "}
                  {branch.principal.title}
                </p>
                <blockquote className="mt-5 border-l-4 border-gold-500 pl-5 text-base leading-relaxed text-ink-700">
                  “{branch.principal.message}”
                </blockquote>
              </div>
            </div>
          </div>
        </section>

        {/* 7. Achievements by Academic Year */}
        <AchievementsSection items={achievements} branchName={branch.shortName} />

        {/* 8. Gallery Preview (links to full Year -> Event Name gallery page) */}
        <section className="py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-semibold tracking-wider text-gold-600 uppercase">
                  AY {SITE_CONFIG.currentAcademicYear} & Archive
                </p>
                <h2 className="mt-2 font-display text-2xl font-bold text-navy-900 sm:text-3xl lg:text-4xl">
                  Campus Moments Gallery
                </h2>
              </div>
              <Link
                href={getPreviewPath(branch.slug, "/gallery")}
                className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-full border border-navy-900 px-5 text-sm font-semibold text-navy-900 transition hover:bg-navy-900 hover:text-white"
              >
                View Full Gallery
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <GalleryBrowser
              events={events}
              siteKey={branch.slug}
              usingFallback={usingFallback}
              maxItems={3}
            />
          </div>
        </section>

        {/* 9. Student / Parent Voices */}
        <section className="border-y border-border-subtle bg-subtle/60 py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wider text-gold-600 uppercase">
                Community Voices
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold text-navy-900 sm:text-3xl">
                Parent & Student Reflections
              </h2>
            </div>

            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {PARENT_VOICES.map((voice) => (
                <figure
                  key={voice.author}
                  className="flex flex-col rounded-2xl border border-border-subtle bg-surface p-6"
                >
                  <Quote className="h-7 w-7 text-gold-500" aria-hidden="true" />
                  <blockquote className="mt-3 flex-1 text-sm leading-relaxed text-ink-700">
                    {voice.quote}
                  </blockquote>
                  <figcaption className="mt-5 border-t border-border-subtle pt-4">
                    <p className="font-display text-sm font-bold text-navy-900">
                      {voice.author}
                    </p>
                    <p className="text-xs text-ink-600">{voice.meta}</p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* 10. Admissions — Age Eligibility Table + Checklist + Inline Enquiry */}
        <section id="admissions" className="py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold tracking-wider text-gold-600 uppercase tabular-nums">
                  Admissions Open · AY {SITE_CONFIG.activeAdmissionYear}
                </p>
                <h2 className="mt-2 font-display text-2xl font-bold text-navy-900 sm:text-3xl lg:text-4xl">
                  Admissions at {branch.branchName}
                </h2>
                <p className="mt-2 text-base text-ink-600">
                  Simple 4-step admission journey: Enquire → Campus Visit → Document Verification → Enrollment.
                </p>
              </div>
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-gold-100 px-3.5 py-1.5 text-xs font-semibold text-navy-900">
                <Sparkles className="h-4 w-4 text-gold-600" aria-hidden="true" />
                {branch.gradesOffered}
              </span>
            </div>

            <div className="mt-10 grid gap-8 lg:grid-cols-12">
              <div className="space-y-6 lg:col-span-7">
                {/* Age Eligibility Table — TS SSC Aug 31 vs Provisional June 1 */}
                <div className="overflow-hidden rounded-2xl border border-border-subtle bg-surface">
                  <div className="border-b border-border-subtle bg-navy-900 px-5 py-4 text-white">
                    <h3 className="font-display text-lg font-bold">
                      Age Eligibility Guidelines ({SITE_CONFIG.curriculum.boardShort})
                    </h3>
                    <p className="mt-0.5 text-xs text-white/75">
                      Separate reference dates for early entry vs. Class 10 board examination.
                    </p>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-border-subtle bg-subtle text-xs font-semibold text-navy-900 uppercase">
                        <tr>
                          <th className="px-5 py-3">Class / Stage</th>
                          <th className="px-5 py-3">Age Guideline</th>
                          <th className="px-5 py-3">Reference Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border-subtle">
                        {SITE_CONFIG.ageCutoffs.earlyEntry.rows.map((row) => (
                          <tr key={row.grade} className="hover:bg-canvas">
                            <td className="px-5 py-3 font-semibold text-navy-900">
                              {row.grade}
                            </td>
                            <td className="px-5 py-3 text-ink-700 tabular-nums">
                              {row.minAge}
                            </td>
                            <td className="px-5 py-3 text-ink-700">
                              {row.cutoffLabel}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="space-y-1.5 border-t border-border-subtle bg-gold-100/55 px-5 py-3.5 text-xs leading-relaxed text-navy-900">
                    <p>
                      <strong>Early Entry Note:</strong> {SITE_CONFIG.ageCutoffs.earlyEntry.note}
                    </p>
                    <p>
                      <strong>TS SSC Board Exam Norm:</strong> {SITE_CONFIG.ageCutoffs.sscBoard.note}
                    </p>
                  </div>
                </div>

                {/* Documents Checklist */}
                <div className="rounded-2xl border border-border-subtle bg-surface p-6">
                  <div className="flex items-center gap-2">
                    <CheckSquare className="h-5 w-5 text-teal-600" aria-hidden="true" />
                    <h3 className="font-display text-lg font-bold text-navy-900">
                      Documents Checklist
                    </h3>
                  </div>
                  <ul className="mt-4 grid gap-2.5 text-sm text-ink-700 sm:grid-cols-2">
                    {ADMISSION_DOCUMENTS.map((doc) => (
                      <li key={doc} className="flex items-start gap-2.5">
                        <span
                          className="mt-1 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border border-teal-600/50 bg-teal-100 text-[10px] font-bold text-teal-700"
                          aria-hidden="true"
                        >
                          ✓
                        </span>
                        <span>{doc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Inline Branch Enquiry Form */}
              <div className="lg:col-span-5">
                <div className="rounded-2xl border border-border-subtle bg-surface p-6 shadow-sm">
                  <h3 className="font-display text-xl font-bold text-navy-900">
                    Request a Callback / Visit
                  </h3>
                  <p className="mt-1 text-sm text-ink-600">
                    Directly routed to the {branch.branchName} campus admissions desk.
                  </p>
                  <div className="mt-5">
                    <EnquiryForm
                      branchSlug={branch.slug}
                      branchDisplayName={fullBranchTitle}
                      source="inline_form"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 11. Local FAQs */}
        <section id="faqs" className="border-t border-border-subtle bg-surface py-16 sm:py-24">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <p className="text-xs font-semibold tracking-wider text-gold-600 uppercase">
                Frequently Asked Questions
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold text-navy-900 sm:text-3xl">
                Admissions & Campus FAQs — {branch.shortName}
              </h2>
            </div>

            <div className="mt-10 divide-y divide-border-subtle rounded-2xl border border-border-subtle bg-canvas">
              {localFaqs.map((faq) => (
                <details key={faq.q} className="group px-5 py-4 sm:px-6">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-base font-semibold text-navy-900">
                    <span>{faq.q}</span>
                    <ChevronDown
                      className="h-5 w-5 shrink-0 text-teal-600 transition group-open:rotate-180"
                      aria-hidden="true"
                    />
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-ink-600">{faq.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* 12. Campus Map & Location */}
        <section className="py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-stretch gap-6 overflow-hidden rounded-3xl border border-border-subtle bg-surface lg:grid-cols-12">
              <div className="flex flex-col justify-center p-6 sm:p-10 lg:col-span-5">
                <p className="text-xs font-semibold tracking-wider text-gold-600 uppercase">
                  Visit Our Campus
                </p>
                <h2 className="mt-2 font-display text-2xl font-bold text-navy-900 sm:text-3xl">
                  {branch.branchName} Location
                </h2>
                <p className="mt-3 flex items-start gap-2 text-sm leading-relaxed text-ink-700">
                  <MapPin className="mt-0.5 h-4.5 w-4.5 shrink-0 text-teal-600" aria-hidden="true" />
                  <span>
                    {branch.address ??
                      `${branch.locality} — exact street address will be populated here once verified in src/config/branches.ts.`}
                  </span>
                </p>
                {branch.officeHours ? (
                  <p className="mt-2 text-sm text-ink-600">
                    <strong>Office Hours:</strong> {branch.officeHours}
                  </p>
                ) : null}
                <div className="mt-6 flex flex-wrap gap-3">
                  <a
                    href={getBranchDirectionsHref(branch)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-teal-600 px-6 text-sm font-semibold text-white transition hover:bg-teal-700"
                  >
                    Open in Google Maps ↗
                  </a>
                  <button
                    type="button"
                    onClick={() => setEnquiryOpen(true)}
                    className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-navy-900 px-5 text-sm font-semibold text-navy-900 transition hover:bg-navy-900 hover:text-white"
                  >
                    Book Campus Visit
                  </button>
                </div>
              </div>

              <div className="min-h-[280px] lg:col-span-7">
                {branch.mapEmbedUrl ? (
                  <iframe
                    src={branch.mapEmbedUrl}
                    title={`${fullBranchTitle} Google Map`}
                    className="h-full min-h-[280px] w-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                ) : (
                  <div className="flex h-full min-h-[280px] flex-col items-center justify-center bg-subtle p-8 text-center">
                    <Trophy className="hidden" aria-hidden="true" />
                    <MapPin className="h-10 w-10 text-teal-600" aria-hidden="true" />
                    <p className="mt-3 font-display text-lg font-bold text-navy-900">
                      Google Map Embed Slot — {branch.branchName}
                    </p>
                    <p className="mt-1.5 max-w-sm text-sm text-ink-600">
                      Paste the verified Google Maps embed URL into{" "}
                      <code className="rounded bg-surface px-1.5 py-0.5 text-xs">
                        src/config/branches.ts
                      </code>{" "}
                      to render the live interactive pin here.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter siteKey={branch.slug} branch={branch} />
      <MobileStickyBar
        siteKey={branch.slug}
        branch={branch}
        onOpenEnquiry={() => setEnquiryOpen(true)}
      />
      <EnquiryModal
        open={enquiryOpen}
        onClose={() => setEnquiryOpen(false)}
        branchSlug={branch.slug}
        branchDisplayName={fullBranchTitle}
      />
    </div>
  );
}
