"use client";

import Link from "next/link";
import { Building2, MapPin, MessageCircle, Phone, Send } from "lucide-react";
import {
  getBranchDirectionsHref,
  getPreviewPath,
  type BranchRecord,
  type SiteKey,
} from "@/config/branches";

/**
 * Clean fixed mobile bottom bar (< md breakpoint).
 * Replaces awkward mid-right floating tabs that collided with tables & footers.
 */
export function MobileStickyBar({
  siteKey,
  branch,
  onOpenEnquiry,
}: {
  siteKey: SiteKey;
  branch?: BranchRecord;
  onOpenEnquiry: () => void;
}) {
  if (siteKey === "central" || !branch) {
    return (
      <nav
        aria-label="Quick mobile actions"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-border-subtle bg-surface/98 px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-4px_20px_rgba(15,35,66,0.08)] backdrop-blur-md md:hidden"
      >
        <div className="grid grid-cols-3 gap-1.5">
          <Link
            href={`${getPreviewPath("central")}#branches`}
            className="flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-lg text-[11px] font-semibold text-navy-900 hover:bg-subtle"
          >
            <Building2 className="h-4.5 w-4.5 text-navy-900" aria-hidden="true" />
            <span>5 Branches</span>
          </Link>
          <Link
            href={getPreviewPath("central", "/gallery")}
            className="flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-lg text-[11px] font-semibold text-navy-900 hover:bg-subtle"
          >
            <MapPin className="h-4.5 w-4.5 text-teal-600" aria-hidden="true" />
            <span>Highlights</span>
          </Link>
          <button
            type="button"
            onClick={onOpenEnquiry}
            className="flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-lg bg-teal-600 text-[11px] font-semibold text-white active:bg-teal-700"
          >
            <Send className="h-4.5 w-4.5" aria-hidden="true" />
            <span>Enquire</span>
          </button>
        </div>
      </nav>
    );
  }

  const phoneHref = branch.phone ? `tel:${branch.phone}` : `${getPreviewPath(siteKey)}#contact`;
  const waNumber = branch.whatsapp?.replace(/\D/g, "");
  const waHref = waNumber
    ? `https://wa.me/${waNumber}?text=${encodeURIComponent(
        `Hello, I would like to enquire about admissions at Sri Sai Ram High School — ${branch.branchName}.`
      )}`
    : `${getPreviewPath(siteKey)}#contact`;
  const directionsHref = getBranchDirectionsHref(branch);

  return (
    <nav
      aria-label="Campus quick actions"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border-subtle bg-surface/98 px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-4px_20px_rgba(15,35,66,0.08)] backdrop-blur-md md:hidden"
    >
      <div className="grid grid-cols-4 gap-1">
        <a
          href={phoneHref}
          className="flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-lg text-[11px] font-semibold text-navy-900 hover:bg-subtle"
        >
          <Phone className="h-4.5 w-4.5 text-navy-900" aria-hidden="true" />
          <span>Call</span>
        </a>
        <a
          href={waHref}
          target={waNumber ? "_blank" : undefined}
          rel={waNumber ? "noopener noreferrer" : undefined}
          className="flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-lg text-[11px] font-semibold text-wa-700 hover:bg-subtle"
        >
          <MessageCircle className="h-4.5 w-4.5 text-wa-600" aria-hidden="true" />
          <span>WhatsApp</span>
        </a>
        <a
          href={directionsHref}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-lg text-[11px] font-semibold text-navy-900 hover:bg-subtle"
        >
          <MapPin className="h-4.5 w-4.5 text-navy-900" aria-hidden="true" />
          <span>Directions</span>
        </a>
        <button
          type="button"
          onClick={onOpenEnquiry}
          className="flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-lg bg-teal-600 text-[11px] font-semibold text-white active:bg-teal-700"
        >
          <Send className="h-4.5 w-4.5" aria-hidden="true" />
          <span>Enquire</span>
        </button>
      </div>
    </nav>
  );
}
