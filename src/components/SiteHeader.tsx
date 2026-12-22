"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, Menu, X } from "lucide-react";
import {
  getPreviewPath,
  type BranchRecord,
  type SiteKey,
} from "@/config/branches";
import { SITE_CONFIG } from "@/config/site";
import { SchoolCrest } from "@/components/BrandMarks";

interface NavLinkItem {
  label: string;
  href: string;
}

export function SiteHeader({
  siteKey,
  branch,
  onOpenEnquiry,
}: {
  siteKey: SiteKey;
  branch?: BranchRecord;
  onOpenEnquiry: () => void;
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Close drawer on Escape
  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  const homePath = getPreviewPath(siteKey);
  const galleryPath = getPreviewPath(siteKey, "/gallery");

  const navItems: NavLinkItem[] =
    siteKey === "central"
      ? [
          { label: "About", href: `${homePath}#legacy` },
          { label: "Branches", href: `${homePath}#branches` },
          { label: "Highlights", href: galleryPath },
          { label: "Notices", href: `${homePath}#notices` },
          { label: "Contact", href: `${homePath}#contact` },
        ]
      : [
          { label: "About", href: `${homePath}#why-us` },
          { label: "Academics", href: `${homePath}#academics` },
          { label: "Admissions", href: `${homePath}#admissions` },
          { label: "Gallery", href: galleryPath },
          { label: "Achievements", href: `${homePath}#achievements` },
        ];

  const ctaLabel =
    siteKey === "central"
      ? `Admissions ${SITE_CONFIG.activeAdmissionYear}`
      : "Enquire Now";

  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle bg-surface/95 backdrop-blur-md">
      {/* Slim utility bar for branch sites linking back to Vidya Educational Society */}
      {branch ? (
        <div className="hidden border-b border-border-subtle bg-subtle/80 sm:block">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-1.5 text-xs text-ink-600 sm:px-6 lg:px-8">
            <Link
              href={getPreviewPath("central")}
              className="inline-flex items-center gap-1.5 font-medium text-navy-900 transition hover:text-teal-700"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              {SITE_CONFIG.society.name} (Est. {SITE_CONFIG.society.estYear}) — All 5 Campuses
            </Link>
            <div className="flex items-center gap-4 tabular-nums">
              {branch.phone ? (
                <a href={`tel:${branch.phone}`} className="font-medium hover:text-navy-900">
                  {branch.phone}
                </a>
              ) : (
                <span className="text-ink-600">
                  {SITE_CONFIG.curriculum.boardFull} · {SITE_CONFIG.curriculum.medium}
                </span>
              )}
              <Link
                href={`${getPreviewPath("central")}#notices`}
                className="font-medium hover:text-navy-900"
              >
                Careers
              </Link>
            </div>
          </div>
        </div>
      ) : null}

      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand Identity */}
        <Link
          href={homePath}
          className="flex min-w-0 items-center gap-3 focus-visible:rounded-lg"
        >
          <SchoolCrest className="h-11 w-auto sm:h-12" priority />
          <div className="min-w-0">
            <p className="truncate font-display text-sm font-bold leading-tight text-navy-900 sm:text-base">
              {siteKey === "central"
                ? SITE_CONFIG.society.name
                : SITE_CONFIG.schoolDisplayName}
            </p>
            <p className="truncate text-[11px] font-medium tracking-wide text-ink-600 uppercase">
              {siteKey === "central"
                ? `${SITE_CONFIG.schoolDisplayName} · Est. ${SITE_CONFIG.society.estYear}`
                : `${branch?.branchName ?? ""}${
                    branch?.estYear ? ` · Est. ${branch.estYear}` : ""
                  }`}
            </p>
          </div>
        </Link>

        {/* Lean 5-item Desktop Navigation + 1 CTA */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 lg:flex"
        >
          {navItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="text-sm font-medium text-ink-700 transition hover:text-teal-700"
            >
              {item.label}
            </Link>
          ))}
          <button
            type="button"
            onClick={onOpenEnquiry}
            className="inline-flex min-h-[40px] items-center justify-center rounded-full bg-teal-600 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700 active:scale-[0.98]"
          >
            {ctaLabel}
          </button>
        </nav>

        {/* Mobile Menu Trigger */}
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-label="Open navigation menu"
          aria-expanded={drawerOpen}
          aria-controls="mobile-nav-drawer"
          className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-border-subtle bg-surface text-navy-900 transition hover:bg-subtle lg:hidden"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Mobile Drawer — Close button stays cleanly above backdrop */}
      {drawerOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-navy-950/60 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside
            id="mobile-nav-drawer"
            aria-label="Mobile navigation"
            className="fixed inset-y-0 right-0 z-10 flex w-[84%] max-w-xs flex-col bg-surface shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-border-subtle px-5 py-4">
              <div className="flex min-w-0 items-center gap-2.5">
                <SchoolCrest className="h-9 w-auto" />
                <span className="truncate font-display text-sm font-bold text-navy-900">
                  {branch ? branch.shortName : "Society Hub"}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border-subtle text-navy-900 hover:bg-subtle"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex flex-1 flex-col gap-1 overflow-y-auto px-4 py-4">
              {navItems.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setDrawerOpen(false)}
                  className="rounded-lg px-3 py-3 text-base font-medium text-ink-900 transition hover:bg-subtle hover:text-teal-700"
                >
                  {item.label}
                </Link>
              ))}

              {branch ? (
                <Link
                  href={getPreviewPath("central")}
                  onClick={() => setDrawerOpen(false)}
                  className="mt-3 flex items-center gap-2 rounded-lg border border-border-subtle bg-subtle px-3 py-2.5 text-sm font-medium text-navy-900"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  All 5 Campuses ({SITE_CONFIG.society.name})
                </Link>
              ) : null}
            </div>

            <div className="border-t border-border-subtle p-4">
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  onOpenEnquiry();
                }}
                className="w-full min-h-[48px] rounded-full bg-teal-600 px-5 text-sm font-semibold text-white transition hover:bg-teal-700"
              >
                {ctaLabel}
              </button>
            </div>
          </aside>
        </div>
      ) : null}
    </header>
  );
}
