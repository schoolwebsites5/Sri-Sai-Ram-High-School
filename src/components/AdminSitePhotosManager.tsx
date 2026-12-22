"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  ImagePlus,
  Loader2,
  Lock,
  Trash2,
} from "lucide-react";
import {
  ALL_BRANCHES,
  getPreviewPath,
  isBranchSlug,
  type BranchSlug,
  type SiteKey,
} from "@/config/branches";
import {
  getSlotsForScope,
  type PhotoSlotDefinition,
} from "@/config/photo-slots";
import {
  getSupabaseBrowserClient,
  isSupabaseConfigured,
  STORAGE_BUCKET,
} from "@/lib/supabase/client";
import { compressImageToDualWebp, formatBytes } from "@/lib/webp";
import { AdminShell } from "@/components/AdminShell";
import { PhotoPlaceholder } from "@/components/BrandMarks";

interface SavedSlotPhoto {
  id: string;
  scope: string;
  slot_key: string;
  public_url: string;
  thumbnail_url: string | null;
  alt_text: string;
  updated_at: string;
}

export function AdminSitePhotosManager() {
  const uid = useId();
  const configured = isSupabaseConfigured();

  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [sessionEmail, setSessionEmail] = useState<string | null>(null);
  const [role, setRole] = useState<"super_admin" | "branch_admin" | null>(null);
  const [adminBranchSlug, setAdminBranchSlug] = useState<BranchSlug | null>(null);
  const [scope, setScope] = useState<SiteKey>("krishnanagar");

  const [photosMap, setPhotosMap] = useState<Record<string, SavedSlotPhoto>>({});
  const [busySlot, setBusySlot] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      const s = data.session;
      if (!s) return;
      setAccessToken(s.access_token);
      setSessionEmail(s.user.email ?? null);
      const r = s.user.app_metadata?.role;
      const b = s.user.app_metadata?.branch_slug;
      if (r === "super_admin") {
        setRole("super_admin");
        setScope("central");
      } else if (r === "branch_admin" && typeof b === "string" && isBranchSlug(b)) {
        setRole("branch_admin");
        setAdminBranchSlug(b);
        setScope(b);
      }
    });
  }, []);

  useEffect(() => {
    if (!accessToken || !role) return;
    let cancelled = false;
    fetch(`/api/admin/site-photos?scope=${encodeURIComponent(scope)}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    })
      .then((res) => res.json().then((json) => ({ ok: res.ok, json })))
      .then(({ ok, json }) => {
        if (cancelled || !ok || !json.ok) return;
        const nextMap: Record<string, SavedSlotPhoto> = {};
        for (const row of (json.photos ?? []) as SavedSlotPhoto[]) {
          nextMap[row.slot_key] = row;
        }
        setPhotosMap(nextMap);
      })
      .catch(() => {
        // Ignore transient errors
      });
    return () => {
      cancelled = true;
    };
  }, [accessToken, role, scope]);

  async function handleUploadSlot(slot: PhotoSlotDefinition, file: File | null) {
    if (!file) return;
    setErrorMsg(null);
    setStatusMsg(null);

    const supabase = getSupabaseBrowserClient();
    if (!supabase || !accessToken) {
      setErrorMsg("Please sign in on /admin/gallery first.");
      return;
    }

    setBusySlot(slot.slotKey);
    try {
      const compressed = await compressImageToDualWebp(file, {
        fullMaxDimension: slot.maxDimension,
        fullQuality: 0.82,
        thumbMaxDimension: 500,
        thumbQuality: 0.76,
      });

      const fullPath = `${scope}/site-photos/${slot.slotKey}-${compressed.full.file.name}`;
      const thumbPath = `${scope}/site-photos/${slot.slotKey}-${compressed.thumb.file.name}`;

      const [fullRes, thumbRes] = await Promise.all([
        supabase.storage.from(STORAGE_BUCKET).upload(fullPath, compressed.full.blob, {
          contentType: "image/webp",
          cacheControl: "31536000",
          upsert: false,
        }),
        supabase.storage.from(STORAGE_BUCKET).upload(thumbPath, compressed.thumb.blob, {
          contentType: "image/webp",
          cacheControl: "31536000",
          upsert: false,
        }),
      ]);

      if (fullRes.error) throw new Error(fullRes.error.message);
      if (thumbRes.error) throw new Error(thumbRes.error.message);

      const publicUrl = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(fullPath).data.publicUrl;
      const thumbnailUrl = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(thumbPath).data.publicUrl;

      const saveRes = await fetch("/api/admin/site-photos", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          scope,
          slotKey: slot.slotKey,
          storagePath: fullPath,
          publicUrl,
          thumbnailPath: thumbPath,
          thumbnailUrl,
          altText: `${slot.label} — ${scope}`,
        }),
      });

      const json = await saveRes.json();
      if (!saveRes.ok || !json.ok) {
        throw new Error(json.error ?? "Failed to save slot photo.");
      }

      URL.revokeObjectURL(compressed.full.previewUrl);
      URL.revokeObjectURL(compressed.thumb.previewUrl);

      setPhotosMap((prev) => ({
        ...prev,
        [slot.slotKey]: json.photo,
      }));
      setStatusMsg(
        `Updated "${slot.label}" (${formatBytes(compressed.originalBytes)} → ${formatBytes(compressed.full.bytes)} WebP). Refresh the live page to see it in place!`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setBusySlot(null);
    }
  }

  async function handleClearSlot(slot: PhotoSlotDefinition) {
    if (!accessToken) return;
    if (!window.confirm(`Remove the photo from "${slot.label}" and revert to the placeholder slot?`)) {
      return;
    }
    setBusySlot(slot.slotKey);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const res = await fetch(
        `/api/admin/site-photos?scope=${encodeURIComponent(scope)}&slotKey=${encodeURIComponent(slot.slotKey)}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );
      if (res.ok) {
        setPhotosMap((prev) => {
          const next = { ...prev };
          delete next[slot.slotKey];
          return next;
        });
        setStatusMsg(`Reverted "${slot.label}" to the geometric placeholder.`);
      }
    } finally {
      setBusySlot(null);
    }
  }

  const slots = getSlotsForScope(scope);
  const inputClass =
    "min-h-[44px] w-full rounded-lg border border-[#b9c0ca] bg-surface px-3.5 text-sm font-medium text-ink-900 focus:border-teal-600 focus:outline-none";

  return (
    <AdminShell
      role={role}
      branchSlug={adminBranchSlug}
      sessionEmail={sessionEmail}
    >
      <div className="mb-8 flex flex-col gap-4 rounded-2xl border border-border-subtle bg-surface p-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <h1 className="font-display text-2xl font-bold text-navy-900">
            Fixed Website Photo Slots
          </h1>
          <p className="mt-1 text-sm leading-relaxed text-ink-600">
            Upload a photo directly into any labeled <strong>Photo Slot</strong> on your website (Hero banner, Classrooms, Labs, Library, Playground, Principal / Founder portraits). Each upload auto-compresses to WebP and replaces that exact spot immediately.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {role === "super_admin" ? (
            <div className="relative w-56">
              <label htmlFor={`${uid}-scope`} className="sr-only">
                Select site to manage photos
              </label>
              <select
                id={`${uid}-scope`}
                value={scope}
                onChange={(e) => setScope(e.target.value as SiteKey)}
                className={`${inputClass} ssr-select pr-10`}
              >
                <option value="central">Central Society (Hero &amp; Founder)</option>
                {ALL_BRANCHES.map((b) => (
                  <option key={b.slug} value={b.slug}>
                    {b.branchName} Campus
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-ink-600"
                aria-hidden="true"
              />
            </div>
          ) : null}

          <Link
            href={getPreviewPath(scope)}
            target="_blank"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-navy-900 px-4 text-xs font-semibold text-navy-900 transition hover:bg-navy-900 hover:text-white"
          >
            Preview Live Page
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {!configured || !role ? (
        <div className="rounded-2xl border border-gold-500/45 bg-gold-100/80 p-6 text-sm text-navy-900">
          <div className="flex items-center gap-2 font-display font-bold">
            <Lock className="h-4.5 w-4.5 text-navy-900" aria-hidden="true" />
            Sign in required
          </div>
          <p className="mt-1.5 text-ink-700">
            Please sign in first on{" "}
            <Link href="/admin/gallery" className="font-semibold text-teal-700 underline underline-offset-2">
              /admin/gallery
            </Link>{" "}
            with your <strong>super_admin</strong> or <strong>branch_admin</strong> account.
          </p>
        </div>
      ) : (
        <>
          {errorMsg ? (
            <p role="alert" className="mb-5 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
              {errorMsg}
            </p>
          ) : null}
          {statusMsg ? (
            <p role="status" className="mb-5 flex items-start gap-2 rounded-xl border border-teal-600/30 bg-teal-100/60 px-4 py-3 text-sm font-medium text-navy-900">
              <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0 text-teal-700" aria-hidden="true" />
              <span>{statusMsg}</span>
            </p>
          ) : null}

          <div className="grid gap-6 md:grid-cols-2">
            {slots.map((slot) => {
              const saved = photosMap[slot.slotKey];
              const isBusy = busySlot === slot.slotKey;
              return (
                <article
                  key={slot.slotKey}
                  className="flex flex-col overflow-hidden rounded-2xl border border-border-subtle bg-surface shadow-xs"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-subtle">
                    {saved?.public_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={saved.public_url}
                        alt={slot.label}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <PhotoPlaceholder
                        label={slot.label}
                        sublabel="Empty — Upload photo below"
                        theme="navy"
                        compact
                      />
                    )}
                    <span
                      className={`absolute top-3 left-3 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        saved
                          ? "bg-teal-600 text-white"
                          : "bg-gold-100 text-navy-900"
                      }`}
                    >
                      {saved ? "Live Photo" : "Placeholder"}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <h2 className="font-display text-lg font-bold text-navy-900">
                      {slot.label}
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-ink-600">
                      <strong>Appears in:</strong> {slot.whereItAppears}
                    </p>
                    <p className="mt-1 text-[11px] text-ink-600">
                      {slot.aspectLabel}
                    </p>

                    <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
                      <label className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-2 rounded-full bg-teal-600 px-5 text-xs font-semibold text-white transition hover:bg-teal-700">
                        {isBusy ? (
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        ) : (
                          <ImagePlus className="h-4 w-4" aria-hidden="true" />
                        )}
                        {saved ? "Replace Photo" : "Upload Photo"}
                        <input
                          type="file"
                          accept="image/*"
                          disabled={isBusy}
                          className="sr-only"
                          onChange={(e) => {
                            const f = e.target.files?.[0] ?? null;
                            void handleUploadSlot(slot, f);
                            e.target.value = "";
                          }}
                        />
                      </label>

                      {saved ? (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleClearSlot(slot)}
                          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-red-200 px-4 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Revert
                        </button>
                      ) : null}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
    </AdminShell>
  );
}
