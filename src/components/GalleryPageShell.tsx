"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, Upload } from "lucide-react";
import {
  getPreviewPath,
  type BranchRecord,
  type SiteKey,
} from "@/config/branches";
import { SITE_CONFIG } from "@/config/site";
import type { GalleryEvent } from "@/lib/types";
import { DevSwitcherBanner } from "@/components/DevSwitcherBanner";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { MobileStickyBar } from "@/components/MobileStickyBar";
import { EnquiryModal } from "@/components/EnquiryModal";
import { GalleryBrowser } from "@/components/GalleryBrowser";

export function GalleryPageShell({
  siteKey,
  branch,
  events,
  usingFallback,
}: {
  siteKey: SiteKey;
  branch?: BranchRecord;
  events: GalleryEvent[];
  usingFallback: boolean;
}) {
  const [enquiryOpen, setEnquiryOpen] = useState(false);

  const branchDisplayName =
    siteKey === "central" || !branch
      ? `${SITE_CONFIG.society.name} (All Campuses)`
      : `${branch.schoolName} — ${branch.branchName}`;

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <DevSwitcherBanner activeSiteKey={siteKey} />
      <SiteHeader
        siteKey={siteKey}
        branch={branch}
        onOpenEnquiry={() => setEnquiryOpen(true)}
      />

      <main className="flex-1">
        <section className="border-b border-border-subtle bg-navy-900 py-12 text-white sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Link
              href={getPreviewPath(siteKey)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold-400 hover:text-gold-200"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to {branch ? `${branch.branchName} Home` : SITE_CONFIG.society.name}
            </Link>
            <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-semibold tracking-wider text-gold-400 uppercase tabular-nums">
                  Year → Event Name Archive · Current AY {SITE_CONFIG.currentAcademicYear}
                </p>
                <h1 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">
                  {branch
                    ? `${branch.branchName} Event Gallery`
                    : "Combined Campus Highlights"}
                </h1>
                <p className="mt-2 max-w-2xl text-sm text-white/80 sm:text-base">
                  Browse visual event albums across academic years. Tap any album card to open the swipeable lightbox viewer.
                </p>
              </div>
              <Link
                href="/admin/gallery"
                className="inline-flex min-h-[42px] w-fit shrink-0 items-center gap-2 rounded-full border border-white/25 bg-navy-800 px-5 text-xs font-semibold text-white transition hover:border-gold-400"
              >
                <Upload className="h-4 w-4 text-gold-400" aria-hidden="true" />
                Staff Uploader
              </Link>
            </div>
          </div>
        </section>

        <section className="py-12 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <GalleryBrowser
              events={events}
              siteKey={siteKey}
              usingFallback={usingFallback}
              showBranchFilter={siteKey === "central"}
            />
          </div>
        </section>
      </main>

      <SiteFooter siteKey={siteKey} branch={branch} />
      <MobileStickyBar
        siteKey={siteKey}
        branch={branch}
        onOpenEnquiry={() => setEnquiryOpen(true)}
      />
      <EnquiryModal
        open={enquiryOpen}
        onClose={() => setEnquiryOpen(false)}
        branchSlug={siteKey}
        branchDisplayName={branchDisplayName}
      />
    </div>
  );
}
