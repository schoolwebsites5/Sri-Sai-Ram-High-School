"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronDown, ChevronUp, Layers, Upload } from "lucide-react";
import {
  ALL_BRANCHES,
  CENTRAL_SITE,
  getPreviewPath,
  type SiteKey,
} from "@/config/branches";

/**
 * Subtle collapsible switcher bar for local Sprint 1 previewing.
 * Lets you jump between Central + all 5 branches via `/site/[siteKey]`
 * even without configuring `*.localhost` in the OS hosts file.
 */
export function DevSwitcherBanner({ activeSiteKey }: { activeSiteKey: SiteKey }) {
  const [expanded, setExpanded] = useState(false);

  // Fail-safe opt-in: hidden in production unless NEXT_PUBLIC_SHOW_DEV_SWITCHER is explicitly "true"
  const isEnabled =
    process.env.NODE_ENV !== "production" ||
    process.env.NEXT_PUBLIC_SHOW_DEV_SWITCHER === "true";

  if (!isEnabled) {
    return null;
  }

  return (
    <div className="border-b border-gold-500/35 bg-navy-950 text-xs text-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-1.5 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-2">
          <Layers className="h-3.5 w-3.5 shrink-0 text-gold-400" aria-hidden="true" />
          <span className="truncate font-medium text-gold-200">
            Preview Mode:
          </span>
          <span className="truncate font-semibold text-white">
            {activeSiteKey === "central"
              ? `${CENTRAL_SITE.name} (Central)`
              : ALL_BRANCHES.find((b) => b.slug === activeSiteKey)?.branchName}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Link
            href="/admin/gallery"
            className="hidden items-center gap-1 rounded border border-white/20 px-2 py-0.5 text-[11px] font-medium text-white transition hover:border-gold-400 hover:text-gold-200 sm:inline-flex"
          >
            <Upload className="h-3 w-3" aria-hidden="true" />
            Admin Gallery
          </Link>
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            className="inline-flex items-center gap-1 rounded bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-white transition hover:bg-white/20"
          >
            Switch Site
            {expanded ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {expanded ? (
        <div className="border-t border-white/10 bg-navy-900">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-4 py-2.5 sm:px-6 lg:px-8">
            <Link
              href={getPreviewPath("central")}
              className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                activeSiteKey === "central"
                  ? "bg-teal-600 text-white"
                  : "bg-white/10 text-white/90 hover:bg-white/20"
              }`}
            >
              Central Society
            </Link>
            {ALL_BRANCHES.map((branch) => (
              <Link
                key={branch.slug}
                href={getPreviewPath(branch.slug)}
                className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                  activeSiteKey === branch.slug
                    ? "bg-teal-600 text-white"
                    : "bg-white/10 text-white/90 hover:bg-white/20"
                }`}
              >
                {branch.shortName}
              </Link>
            ))}
            <Link
              href="/admin/gallery"
              className="ml-auto inline-flex items-center gap-1 rounded-full border border-gold-400/50 px-3 py-1 text-[11px] font-semibold text-gold-200 transition hover:bg-gold-500/15 sm:hidden"
            >
              <Upload className="h-3 w-3" aria-hidden="true" />
              Admin Gallery
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
