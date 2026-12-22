"use client";

import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";
import type { BranchSlug } from "@/config/branches";
import { SITE_CONFIG } from "@/config/site";
import { EnquiryForm } from "@/components/InlineEnquiryForm";

/**
 * Accessible native `<dialog>` Enquiry Modal.
 * - NEVER auto-opens on page load (strictly triggered by user click).
 * - Uses `closedby="any"` with pointer-boundary fallback for Safari.
 * - Always injects the active branch name into heading and form confirmation.
 * - No redundant role="dialog" / aria-modal / body overflow locking.
 */
export function EnquiryModal({
  open,
  onClose,
  branchSlug,
  branchDisplayName,
}: {
  open: boolean;
  onClose: () => void;
  branchSlug: BranchSlug | "central";
  branchDisplayName: string;
}) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Light-dismiss fallback for browsers without `closedby` attribute support
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = "";
      onClose();
    };
    dialog.addEventListener("close", handleClose);

    let cleanupPointer: (() => void) | undefined;
    if (typeof HTMLDialogElement !== "undefined" && !("closedBy" in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const isOutside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      const onDown = (e: PointerEvent) => {
        pressedOutside = isOutside(e);
      };
      const onUp = (e: PointerEvent) => {
        if (pressedOutside && isOutside(e)) dialog.close();
      };
      dialog.addEventListener("pointerdown", onDown);
      dialog.addEventListener("pointerup", onUp);
      cleanupPointer = () => {
        dialog.removeEventListener("pointerdown", onDown);
        dialog.removeEventListener("pointerup", onUp);
      };
    }

    return () => {
      dialog.removeEventListener("close", handleClose);
      cleanupPointer?.();
    };
  }, [onClose]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      {...({ closedby: "any" } as Record<string, string>)}
      className="m-auto w-[calc(100%-1.5rem)] max-w-xl rounded-2xl border border-border-subtle bg-surface p-0 text-ink-900 shadow-2xl"
    >
      <div className="flex items-start justify-between gap-4 border-b border-border-subtle bg-navy-900 px-6 py-5 text-white">
        <div>
          <p className="text-[11px] font-semibold tracking-wider text-gold-400 uppercase tabular-nums">
            Admissions Open · AY {SITE_CONFIG.activeAdmissionYear}
          </p>
          <h2 id={titleId} className="mt-1 font-display text-lg font-bold leading-snug sm:text-xl">
            Enquire — {branchDisplayName}
          </h2>
        </div>
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Close enquiry modal"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 text-white transition hover:bg-white/15"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <div className="max-h-[78dvh] overflow-y-auto px-6 py-5">
        <EnquiryForm
          branchSlug={branchSlug}
          branchDisplayName={branchDisplayName}
          source={branchSlug === "central" ? "central_form" : "website_modal"}
          allowBranchSelection={branchSlug === "central"}
        />
      </div>
    </dialog>
  );
}
