"use client";

import Link from "next/link";
import { ChevronDown, Mail, MapPin, Phone } from "lucide-react";
import {
  ALL_BRANCHES,
  getBranchDirectionsHref,
  getPreviewPath,
  type BranchRecord,
  type SiteKey,
} from "@/config/branches";
import { getCopyrightYear, SITE_CONFIG } from "@/config/site";
import { SchoolCrest } from "@/components/BrandMarks";

/**
 * Responsive footer that NEVER hides Quick Links on mobile (uses native
 * <details> accordion on small screens, expanded columns on desktop).
 * Reserves bottom padding on mobile so the sticky action bar never overlaps copy.
 */
export function SiteFooter({
  siteKey,
  branch,
}: {
  siteKey: SiteKey;
  branch?: BranchRecord;
}) {
  const year = getCopyrightYear();
  const homePath = getPreviewPath(siteKey);
  const galleryPath = getPreviewPath(siteKey, "/gallery");

  const quickLinks =
    siteKey === "central"
      ? [
          { label: "Founding Legacy (1990)", href: `${homePath}#legacy` },
          { label: "Our 5 Branches", href: `${homePath}#branches` },
          { label: "Highlights Gallery", href: galleryPath },
          { label: "Notices & Careers", href: `${homePath}#notices` },
          { label: "Admin Gallery Uploader", href: "/admin/gallery" },
        ]
      : [
          { label: "Why Choose Us", href: `${homePath}#why-us` },
          { label: "TS SSC Academics", href: `${homePath}#academics` },
          { label: "Admissions & Age Norms", href: `${homePath}#admissions` },
          { label: "Event Gallery", href: galleryPath },
          { label: "Achievements", href: `${homePath}#achievements` },
          { label: "Local FAQs", href: `${homePath}#faqs` },
        ];

  return (
    <footer
      id="contact"
      className="border-t border-gold-500/30 bg-navy-900 pb-24 text-white md:pb-10"
    >
      <div className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <div className="flex items-center gap-3">
              <SchoolCrest className="h-12 w-auto" onDark />
              <div>
                <p className="font-display text-base font-bold text-white">
                  {siteKey === "central"
                    ? SITE_CONFIG.society.name
                    : SITE_CONFIG.schoolDisplayName}
                </p>
                <p className="text-xs font-medium text-gold-400">
                  {siteKey === "central"
                    ? `Est. ${SITE_CONFIG.society.estYear} · Hyderabad`
                    : `${branch?.branchName ?? ""}${
                        branch?.estYear ? ` · Est. ${branch.estYear}` : ""
                      }`}
                </p>
              </div>
            </div>

            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/75">
              {siteKey === "central"
                ? SITE_CONFIG.society.tagline
                : `A ${SITE_CONFIG.curriculum.boardFull} (${SITE_CONFIG.curriculum.medium}) campus of ${SITE_CONFIG.society.name}, serving families in ${branch?.locality ?? "Hyderabad"}.`}
            </p>

            {/* Branch Contact Details (shows verified data or discreet pending note) */}
            {branch ? (
              <div className="mt-5 space-y-2.5 text-sm text-white/80">
                <div className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" aria-hidden="true" />
                  <div>
                    <p>{branch.address ?? `${branch.locality} (Full street address pending confirmation)`}</p>
                    <a
                      href={getBranchDirectionsHref(branch)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-0.5 inline-block text-xs font-semibold text-gold-400 underline underline-offset-2 hover:text-gold-200"
                    >
                      Open in Google Maps ↗
                    </a>
                  </div>
                </div>
                {branch.phone ? (
                  <div className="flex items-center gap-2.5 tabular-nums">
                    <Phone className="h-4 w-4 shrink-0 text-gold-400" aria-hidden="true" />
                    <a href={`tel:${branch.phone}`} className="hover:text-white">
                      {branch.phone}
                    </a>
                  </div>
                ) : null}
                {branch.email ? (
                  <div className="flex items-center gap-2.5">
                    <Mail className="h-4 w-4 shrink-0 text-gold-400" aria-hidden="true" />
                    <a href={`mailto:${branch.email}`} className="hover:text-white">
                      {branch.email}
                    </a>
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>

          {/* Quick Links — accordion on mobile, open column on md+ */}
          <div className="lg:col-span-3">
            <details className="group border-b border-white/15 pb-3 md:hidden" open>
              <summary className="flex cursor-pointer list-none items-center justify-between py-1 font-display text-sm font-semibold text-gold-400">
                Quick Links
                <ChevronDown
                  className="h-4 w-4 transition group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <ul className="mt-3 space-y-2 text-sm text-white/80">
                {quickLinks.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="hover:text-white">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </details>

            <div className="hidden md:block">
              <h2 className="font-display text-sm font-semibold tracking-wide text-gold-400 uppercase">
                Quick Links
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm text-white/80">
                {quickLinks.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="transition hover:text-white">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* 5 Campuses Directory */}
          <div className="lg:col-span-5">
            <h2 className="font-display text-sm font-semibold tracking-wide text-gold-400 uppercase">
              Our 5 Hyderabad Campuses
            </h2>
            <ul className="mt-4 grid grid-cols-1 gap-2.5 text-sm sm:grid-cols-2">
              {ALL_BRANCHES.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={getPreviewPath(item.slug)}
                    className={`group flex items-center justify-between rounded-lg border px-3 py-2 transition ${
                      siteKey === item.slug
                        ? "border-gold-500/60 bg-navy-800 text-white"
                        : "border-white/10 bg-navy-800/40 text-white/80 hover:border-white/25 hover:text-white"
                    }`}
                  >
                    <span className="truncate font-medium">{item.branchName}</span>
                    {item.estYear ? (
                      <span className="ml-2 shrink-0 text-[11px] text-gold-400 tabular-nums">
                        Est. {item.estYear}
                      </span>
                    ) : null}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/15 pt-6 text-xs text-white/65 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {SITE_CONFIG.society.name} · {SITE_CONFIG.schoolDisplayName}. All rights reserved.
          </p>
          <p className="tabular-nums">
            AY {SITE_CONFIG.currentAcademicYear} · Admissions {SITE_CONFIG.activeAdmissionYear}
          </p>
        </div>
      </div>
    </footer>
  );
}
