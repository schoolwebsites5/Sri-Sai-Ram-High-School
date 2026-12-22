"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { ALL_BRANCHES } from "@/config/branches";
import type { GalleryEvent } from "@/lib/types";
import { PhotoPlaceholder } from "@/components/BrandMarks";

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
 * Full-screen swipeable Lightbox using native `<dialog>`.
 * Supports keyboard navigation (← / → / Esc), touch swipe left/right,
 * thumbnail strip, and caption display.
 */
export function GalleryLightbox({
  event,
  initialIndex = 0,
  onClose,
}: {
  event: GalleryEvent | null;
  initialIndex?: number;
  onClose: () => void;
}) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const touchStartX = useRef<number | null>(null);
  const [index, setIndex] = useState(initialIndex);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (event) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [event]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const handleClose = () => {
      dialog.returnValue = "";
      onClose();
    };
    dialog.addEventListener("close", handleClose);
    return () => dialog.removeEventListener("close", handleClose);
  }, [onClose]);

  const total = event?.photos.length ?? 0;

  useEffect(() => {
    if (!event || total === 0) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        setIndex((i) => (i + 1) % total);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        setIndex((i) => (i - 1 + total) % total);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [event, total]);

  const currentPhoto = event?.photos[index] ?? null;
  const branchLabel = event
    ? ALL_BRANCHES.find((b) => b.slug === event.branchSlug)?.branchName ?? event.branchSlug
    : "";

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      {...({ closedby: "any" } as Record<string, string>)}
      className="m-0 h-dvh max-h-dvh w-screen max-w-none bg-navy-950/96 p-0 text-white"
    >
      {event && currentPhoto ? (
        <div className="flex h-full flex-col">
          {/* Top Bar */}
          <div className="flex items-center justify-between gap-4 border-b border-white/15 px-4 py-3 sm:px-6">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold tracking-wider text-gold-400 uppercase tabular-nums">
                {branchLabel} · AY {event.academicYear} · {formatEventDate(event.eventDate)}
              </p>
              <h2 id={titleId} className="truncate font-display text-base font-bold sm:text-lg">
                {event.eventName}
              </h2>
            </div>

            <div className="flex shrink-0 items-center gap-3">
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold tabular-nums">
                {index + 1} / {total}
              </span>
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                aria-label="Close lightbox"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 text-white transition hover:bg-white/15"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Main Swipeable Stage */}
          <div
            className="relative flex flex-1 items-center justify-center overflow-hidden px-4 py-4 sm:px-16"
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              if (touchStartX.current === null || total <= 1) return;
              const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
              const delta = endX - touchStartX.current;
              touchStartX.current = null;
              if (delta < -45) setIndex((i) => (i + 1) % total);
              else if (delta > 45) setIndex((i) => (i - 1 + total) % total);
            }}
          >
            {total > 1 ? (
              <button
                type="button"
                onClick={() => setIndex((i) => (i - 1 + total) % total)}
                aria-label="Previous photo"
                className="absolute left-3 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-navy-900/80 text-white transition hover:bg-teal-600 sm:left-5"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
            ) : null}

            <div className="flex max-h-full w-full max-w-5xl flex-col items-center gap-3">
              <div className="aspect-[16/10] w-full max-w-4xl overflow-hidden rounded-xl border border-white/15 bg-navy-900 shadow-2xl">
                {currentPhoto.publicUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={currentPhoto.publicUrl}
                    alt={currentPhoto.altText || event.eventName}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <PhotoPlaceholder
                    label={`${event.eventName} — Photo ${index + 1}`}
                    sublabel="Upload compressed WebP campus photos via /admin/gallery"
                    theme={currentPhoto.placeholderTheme ?? event.placeholderTheme ?? "navy"}
                  />
                )}
              </div>
              <p className="max-w-2xl text-center text-sm text-white/80">
                {currentPhoto.caption}
              </p>
            </div>

            {total > 1 ? (
              <button
                type="button"
                onClick={() => setIndex((i) => (i + 1) % total)}
                aria-label="Next photo"
                className="absolute right-3 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-navy-900/80 text-white transition hover:bg-teal-600 sm:right-5"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            ) : null}
          </div>

          {/* Thumbnail Strip */}
          {total > 1 ? (
            <div className="border-t border-white/10 px-4 py-3">
              <div className="no-scrollbar mx-auto flex max-w-4xl items-center justify-start gap-2 overflow-x-auto sm:justify-center">
                {event.photos.map((photo, idx) => (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => setIndex(idx)}
                    aria-label={`View photo ${idx + 1} of ${total}`}
                    aria-current={idx === index ? "true" : undefined}
                    className={`h-14 w-22 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                      idx === index
                        ? "border-gold-400 opacity-100"
                        : "border-transparent opacity-55 hover:opacity-90"
                    }`}
                  >
                    {photo.thumbnailUrl || photo.publicUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={photo.thumbnailUrl || photo.publicUrl || ""}
                        alt=""
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <PhotoPlaceholder
                        label={`${idx + 1}`}
                        theme={photo.placeholderTheme ?? "navy"}
                        compact
                      />
                    )}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </dialog>
  );
}
