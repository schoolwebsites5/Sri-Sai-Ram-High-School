"use client";

import { useCallback, useEffect, useId, useState, type FormEvent } from "react";
import {
  CheckCircle2,
  ChevronDown,
  ImagePlus,
  Loader2,
  Lock,
  Star,
  Trash2,
  Upload,
} from "lucide-react";
import { ALL_BRANCHES, isBranchSlug, type BranchSlug } from "@/config/branches";
import { SITE_CONFIG } from "@/config/site";
import {
  getSupabaseBrowserClient,
  isSupabaseConfigured,
  STORAGE_BUCKET,
} from "@/lib/supabase/client";
import { GALLERY_CATEGORIES, type GalleryCategory } from "@/lib/types";
import {
  compressImageToDualWebp,
  formatBytes,
  slugifySegment,
  type DualWebpResult,
} from "@/lib/webp";
import { AdminShell } from "@/components/AdminShell";

interface StagedPhoto extends DualWebpResult {
  id: string;
  caption: string;
}

interface AdminEventRow {
  id: string;
  academic_year: string;
  event_name: string;
  category: GalleryCategory;
  event_date: string;
  description: string | null;
  cover_photo_url: string | null;
  show_on_central: boolean;
  is_published: boolean;
  branches: { slug: BranchSlug; display_name: string } | Array<{ slug: BranchSlug; display_name: string }>;
  gallery_photos: Array<{
    id: string;
    public_url: string;
    thumbnail_url: string | null;
    caption: string | null;
  }>;
}

export function AdminGalleryUploader() {
  const uid = useId();
  const configured = isSupabaseConfigured();

  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [sessionEmail, setSessionEmail] = useState<string | null>(null);
  const [role, setRole] = useState<"super_admin" | "branch_admin" | null>(null);
  const [adminBranchSlug, setAdminBranchSlug] = useState<BranchSlug | null>(null);
  const [authChecking, setAuthChecking] = useState(configured);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  // Create form state
  const [branchSlug, setBranchSlug] = useState<BranchSlug>("krishnanagar");
  const [academicYear, setAcademicYear] = useState<string>(SITE_CONFIG.currentAcademicYear);
  const [eventName, setEventName] = useState("");
  const [eventDate, setEventDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [category, setCategory] = useState<GalleryCategory>("Celebrations");
  const [description, setDescription] = useState("");
  const [showOnCentral, setShowOnCentral] = useState(false);

  // Dual-size WebP queue
  const [staged, setStaged] = useState<StagedPhoto[]>([]);
  const [coverIndex, setCoverIndex] = useState(0);
  const [compressing, setCompressing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Existing events dashboard
  const [events, setEvents] = useState<AdminEventRow[]>([]);
  const [loadingEvents, setLoadingEvents] = useState(false);
  const [filterBranch, setFilterBranch] = useState<string>("all");

  const syncSession = useCallback(
    (
      session: {
        access_token: string;
        user: { email?: string; app_metadata?: Record<string, unknown> };
      } | null
    ) => {
      if (!session) {
        setAccessToken(null);
        setSessionEmail(null);
        setRole(null);
        setAdminBranchSlug(null);
        return;
      }

      setAccessToken(session.access_token);
      setSessionEmail(session.user.email ?? null);
      const rawRole = session.user.app_metadata?.role;
      const rawBranch = session.user.app_metadata?.branch_slug;

      if (rawRole === "super_admin") {
        setRole("super_admin");
        setAdminBranchSlug(null);
      } else if (rawRole === "branch_admin" && typeof rawBranch === "string" && isBranchSlug(rawBranch)) {
        setRole("branch_admin");
        setAdminBranchSlug(rawBranch);
        setBranchSlug(rawBranch);
      } else {
        setRole(null);
        setAdminBranchSlug(null);
      }
    },
    []
  );

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    supabase.auth.getSession().then(({ data }) => {
      syncSession(data.session);
      setAuthChecking(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      syncSession(session);
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, [syncSession]);

  const fetchEvents = useCallback(async () => {
    if (!accessToken) return;
    setLoadingEvents(true);
    try {
      const qs =
        role === "super_admin" && filterBranch !== "all"
          ? `?branch=${encodeURIComponent(filterBranch)}`
          : "";
      const res = await fetch(`/api/admin/gallery${qs}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const json = await res.json();
      if (res.ok && json.ok) {
        setEvents(json.events ?? []);
      }
    } finally {
      setLoadingEvents(false);
    }
  }, [accessToken, role, filterBranch]);

  useEffect(() => {
    if (!accessToken || !role) return;
    let cancelled = false;
    const qs =
      role === "super_admin" && filterBranch !== "all"
        ? `?branch=${encodeURIComponent(filterBranch)}`
        : "";

    fetch(`/api/admin/gallery${qs}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    })
      .then((res) => res.json().then((json) => ({ ok: res.ok, json })))
      .then(({ ok, json }) => {
        if (!cancelled && ok && json.ok) {
          setEvents(json.events ?? []);
        }
      })
      .catch(() => {
        // Keep current list on transient error
      });

    return () => {
      cancelled = true;
    };
  }, [accessToken, role, filterBranch]);

  async function handleSignIn(e: FormEvent) {
    e.preventDefault();
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    setAuthError(null);
    setSigningIn(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: loginEmail.trim(),
        password: loginPassword,
      });
      if (error) setAuthError(error.message);
    } finally {
      setSigningIn(false);
    }
  }

  async function handleSignOut() {
    const supabase = getSupabaseBrowserClient();
    await supabase?.auth.signOut();
    syncSession(null);
    setEvents([]);
  }

  async function handleFilesSelected(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploadError(null);
    setCompressing(true);

    try {
      const newItems: StagedPhoto[] = [];
      for (const file of Array.from(files)) {
        if (!file.type.startsWith("image/")) continue;
        const compressed = await compressImageToDualWebp(file);
        newItems.push({
          ...compressed,
          id: `${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          caption: "",
        });
      }
      setStaged((prev) => [...prev, ...newItems]);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Could not compress image.");
    } finally {
      setCompressing(false);
    }
  }

  function removeStaged(id: string) {
    setStaged((prev) => {
      const idx = prev.findIndex((p) => p.id === id);
      const target = prev[idx];
      if (target) {
        URL.revokeObjectURL(target.full.previewUrl);
        URL.revokeObjectURL(target.thumb.previewUrl);
      }
      const next = prev.filter((p) => p.id !== id);
      if (coverIndex >= next.length) setCoverIndex(0);
      return next;
    });
  }

  async function handleCreateEvent(e: FormEvent) {
    e.preventDefault();
    setUploadError(null);
    setUploadStatus(null);

    if (!eventName.trim()) {
      setUploadError("Please enter a clear event name.");
      return;
    }
    if (staged.length === 0) {
      setUploadError("Select at least one image for dual-size WebP compression.");
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase || !accessToken) {
      const orig = staged.reduce((s, p) => s + p.originalBytes, 0);
      const full = staged.reduce((s, p) => s + p.full.bytes, 0);
      const thumb = staged.reduce((s, p) => s + p.thumb.bytes, 0);
      setUploadStatus(
        `Dual-size WebP test passed: ${staged.length} photo(s) compressed (${formatBytes(orig)} → full ${formatBytes(full)} + thumb ${formatBytes(thumb)}). Connect Supabase env vars to persist.`
      );
      return;
    }

    setUploading(true);
    try {
      const targetBranch = role === "branch_admin" && adminBranchSlug ? adminBranchSlug : branchSlug;
      const eventSlug = slugifySegment(eventName);

      const uploadedPhotos: Array<{
        storagePath: string;
        publicUrl: string;
        thumbnailPath: string;
        thumbnailUrl: string;
        caption: string;
        altText: string;
        width: number;
        height: number;
        sizeBytes: number;
        thumbSizeBytes: number;
        sortOrder: number;
      }> = [];

      for (let i = 0; i < staged.length; i += 1) {
        const photo = staged[i];
        const fullPath = `${targetBranch}/${academicYear}/${eventSlug}/${photo.full.file.name}`;
        const thumbPath = `${targetBranch}/${academicYear}/${eventSlug}/${photo.thumb.file.name}`;
        setUploadStatus(`Uploading photo ${i + 1} / ${staged.length} (full + thumbnail WebP)...`);

        const [fullRes, thumbRes] = await Promise.all([
          supabase.storage.from(STORAGE_BUCKET).upload(fullPath, photo.full.blob, {
            contentType: "image/webp",
            cacheControl: "31536000",
            upsert: false,
          }),
          supabase.storage.from(STORAGE_BUCKET).upload(thumbPath, photo.thumb.blob, {
            contentType: "image/webp",
            cacheControl: "31536000",
            upsert: false,
          }),
        ]);

        if (fullRes.error) throw new Error(fullRes.error.message);
        if (thumbRes.error) throw new Error(thumbRes.error.message);

        const fullUrl = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(fullPath).data.publicUrl;
        const thumbUrl = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(thumbPath).data.publicUrl;

        uploadedPhotos.push({
          storagePath: fullPath,
          publicUrl: fullUrl,
          thumbnailPath: thumbPath,
          thumbnailUrl: thumbUrl,
          caption: photo.caption.trim() || eventName.trim(),
          altText: photo.caption.trim() || `${eventName.trim()} — photo ${i + 1}`,
          width: photo.full.width,
          height: photo.full.height,
          sizeBytes: photo.full.bytes,
          thumbSizeBytes: photo.thumb.bytes,
          sortOrder: i,
        });
      }

      const selectedCover = uploadedPhotos[coverIndex] ?? uploadedPhotos[0];

      const apiRes = await fetch("/api/admin/gallery", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          branchSlug: targetBranch,
          academicYear,
          eventName: eventName.trim(),
          category,
          eventDate,
          description: description.trim() || undefined,
          showOnCentral: role === "super_admin" ? showOnCentral : false,
          coverPhotoUrl: selectedCover?.thumbnailUrl ?? selectedCover?.publicUrl ?? null,
          photos: uploadedPhotos,
        }),
      });

      const json = await apiRes.json();
      if (!apiRes.ok || !json.ok) {
        throw new Error(json.error ?? "Server rejected event creation.");
      }

      staged.forEach((p) => {
        URL.revokeObjectURL(p.full.previewUrl);
        URL.revokeObjectURL(p.thumb.previewUrl);
      });
      setStaged([]);
      setCoverIndex(0);
      setEventName("");
      setDescription("");
      setShowOnCentral(false);
      setUploadStatus(`Published "${eventName.trim()}" (${uploadedPhotos.length} dual-size WebP pairs).`);
      void fetchEvents();
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  async function toggleCentral(ev: AdminEventRow) {
    if (!accessToken || role !== "super_admin") return;
    const res = await fetch(`/api/admin/gallery/${ev.id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ showOnCentral: !ev.show_on_central }),
    });
    if (res.ok) void fetchEvents();
  }

  async function setCoverPhoto(ev: AdminEventRow, photoUrl: string) {
    if (!accessToken) return;
    const res = await fetch(`/api/admin/gallery/${ev.id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ coverPhotoUrl: photoUrl }),
    });
    if (res.ok) void fetchEvents();
  }

  async function deleteEvent(ev: AdminEventRow) {
    if (!accessToken) return;
    if (!window.confirm(`Delete "${ev.event_name}" and all its WebP photos from Storage?`)) return;
    const res = await fetch(`/api/admin/gallery/${ev.id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (res.ok) void fetchEvents();
  }

  const totalOrig = staged.reduce((s, p) => s + p.originalBytes, 0);
  const totalFull = staged.reduce((s, p) => s + p.full.bytes, 0);
  const totalThumb = staged.reduce((s, p) => s + p.thumb.bytes, 0);
  const inputClass =
    "min-h-[46px] w-full rounded-lg border border-[#b9c0ca] bg-surface px-3.5 text-base text-ink-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20";

  return (
    <AdminShell
      role={role}
      branchSlug={adminBranchSlug}
      sessionEmail={sessionEmail}
      onSignOut={handleSignOut}
    >
      {!configured ? (
        <div className="mb-8 rounded-2xl border border-gold-500/45 bg-gold-100/80 p-5 text-sm text-navy-900">
          <p className="font-display font-bold">
            Supabase Not Connected — Local Dual-Size WebP Compression Test Mode
          </p>
          <p className="mt-1.5 leading-relaxed text-ink-700">
            Select images below to verify dual-size WebP output (<strong>1600px full view</strong> + <strong>500px mobile thumbnail</strong>). Add{" "}
            <code className="rounded bg-white px-1.5 py-0.5 text-xs">NEXT_PUBLIC_SUPABASE_URL</code>,{" "}
            <code className="rounded bg-white px-1.5 py-0.5 text-xs">NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code>, and{" "}
            <code className="rounded bg-white px-1.5 py-0.5 text-xs">SUPABASE_SECRET_KEY</code> to{" "}
            <code className="rounded bg-white px-1.5 py-0.5 text-xs">.env.local</code> and run migrations{" "}
            <code className="rounded bg-white px-1.5 py-0.5 text-xs">0001</code> &amp;{" "}
            <code className="rounded bg-white px-1.5 py-0.5 text-xs">0002</code> to enable branch-scoped persistence.
          </p>
        </div>
      ) : null}

      {authChecking ? (
        <div className="flex items-center justify-center py-20 text-sm text-ink-600">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-teal-600" aria-hidden="true" />
          Verifying admin session...
        </div>
      ) : configured && !sessionEmail ? (
        <div className="mx-auto max-w-md rounded-2xl border border-border-subtle bg-surface p-7 shadow-sm">
          <div className="flex items-center gap-2.5 text-navy-900">
            <Lock className="h-5 w-5 text-teal-600" aria-hidden="true" />
            <h1 className="font-display text-xl font-bold">Staff Sign In</h1>
          </div>
          <p className="mt-2 text-sm text-ink-600">
            Requires Supabase Auth <code className="rounded bg-subtle px-1 py-0.5 text-xs">app_metadata.role</code> of{" "}
            <code className="rounded bg-subtle px-1 py-0.5 text-xs">super_admin</code> or{" "}
            <code className="rounded bg-subtle px-1 py-0.5 text-xs">branch_admin</code>.
          </p>
          <form onSubmit={handleSignIn} className="mt-6 space-y-4">
            <div>
              <label htmlFor={`${uid}-email`} className="mb-1 block text-sm font-medium text-navy-900">
                Staff Email
              </label>
              <input
                id={`${uid}-email`}
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor={`${uid}-password`} className="mb-1 block text-sm font-medium text-navy-900">
                Password
              </label>
              <input
                id={`${uid}-password`}
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className={inputClass}
              />
            </div>
            {authError ? (
              <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                {authError}
              </p>
            ) : null}
            <button
              type="submit"
              disabled={signingIn}
              className="inline-flex min-h-[46px] w-full items-center justify-center rounded-full bg-teal-600 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-70"
            >
              {signingIn ? "Signing in..." : "Sign In"}
            </button>
          </form>
        </div>
      ) : (
        <div className="space-y-10">
          <form onSubmit={handleCreateEvent} className="space-y-6 rounded-2xl border border-border-subtle bg-surface p-6 shadow-xs sm:p-8">
            <div>
              <h1 className="font-display text-2xl font-bold text-navy-900">
                Upload Event Album (Dual-Size WebP)
              </h1>
              <p className="mt-1 text-sm text-ink-600">
                Albums uploaded here appear on your branch&apos;s{" "}
                <strong>Event Gallery</strong> page and the homepage{" "}
                <strong>Campus Moments Gallery</strong> preview (and on the Central Society site only if a{" "}
                <code className="rounded bg-subtle px-1 py-0.5 text-xs">super_admin</code> enables{" "}
                <code className="rounded bg-subtle px-1 py-0.5 text-xs">show_on_central</code>).{" "}
                Need to replace a fixed homepage <strong>Photo Slot</strong> (Hero, Classrooms, Labs, Principal)? Use the{" "}
                <a href="/admin/photos" className="font-semibold text-teal-700 underline underline-offset-2">
                  Site Photos
                </a>{" "}
                tab.
              </p>
              <p className="mt-1 text-xs text-ink-600">
                Generates a <strong>1600px full WebP</strong> + <strong>500px thumbnail WebP</strong> under{" "}
                <code className="rounded bg-subtle px-1.5 py-0.5 text-[11px]">
                  {STORAGE_BUCKET}/{branchSlug}/{academicYear}/{slugifySegment(eventName || "event-name")}/
                </code>
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label htmlFor={`${uid}-branch`} className="mb-1.5 block text-sm font-medium text-navy-900">
                  Campus Branch
                </label>
                <div className="relative">
                  <select
                    id={`${uid}-branch`}
                    value={branchSlug}
                    disabled={role === "branch_admin"}
                    onChange={(e) => setBranchSlug(e.target.value as BranchSlug)}
                    className={`${inputClass} ssr-select pr-10 disabled:bg-subtle disabled:text-ink-600`}
                  >
                    {ALL_BRANCHES.map((b) => (
                      <option key={b.slug} value={b.slug}>
                        {b.branchName}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-ink-600" aria-hidden="true" />
                </div>
              </div>
              <div>
                <label htmlFor={`${uid}-year`} className="mb-1.5 block text-sm font-medium text-navy-900">
                  Academic Year
                </label>
                <input
                  id={`${uid}-year`}
                  type="text"
                  required
                  value={academicYear}
                  onChange={(e) => setAcademicYear(e.target.value)}
                  className={`${inputClass} tabular-nums`}
                />
              </div>
              <div>
                <label htmlFor={`${uid}-cat`} className="mb-1.5 block text-sm font-medium text-navy-900">
                  Category
                </label>
                <div className="relative">
                  <select
                    id={`${uid}-cat`}
                    value={category}
                    onChange={(e) => setCategory(e.target.value as GalleryCategory)}
                    className={`${inputClass} ssr-select pr-10`}
                  >
                    {GALLERY_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-ink-600" aria-hidden="true" />
                </div>
              </div>
              <div>
                <label htmlFor={`${uid}-date`} className="mb-1.5 block text-sm font-medium text-navy-900">
                  Event Date
                </label>
                <input
                  id={`${uid}-date`}
                  type="date"
                  required
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className={`${inputClass} tabular-nums`}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor={`${uid}-name`} className="mb-1.5 block text-sm font-medium text-navy-900">
                  Event Name <span className="text-red-700">*</span>
                </label>
                <input
                  id={`${uid}-name`}
                  type="text"
                  required
                  value={eventName}
                  onChange={(e) => setEventName(e.target.value)}
                  placeholder="e.g., Annual Sports Meet"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor={`${uid}-desc`} className="mb-1.5 block text-sm font-medium text-navy-900">
                  Short Description
                </label>
                <input
                  id={`${uid}-desc`}
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Optional album summary"
                  className={inputClass}
                />
              </div>
            </div>

            {role === "super_admin" || !configured ? (
              <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium text-navy-900">
                <input
                  type="checkbox"
                  checked={showOnCentral}
                  onChange={(e) => setShowOnCentral(e.target.checked)}
                  className="h-4 w-4 rounded accent-teal-600"
                />
                Show on Central Society Highlights (<code>show_on_central</code> — super_admin only)
              </label>
            ) : (
              <p className="text-xs text-ink-600">
                Branch admins publish directly to their assigned campus. A{" "}
                <strong>super_admin</strong> controls Central Society highlights.
              </p>
            )}

            <label
              htmlFor={`${uid}-files`}
              className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-teal-600/40 bg-canvas px-6 py-9 text-center transition hover:border-teal-600 hover:bg-teal-100/20"
            >
              {compressing ? (
                <Loader2 className="h-8 w-8 animate-spin text-teal-600" aria-hidden="true" />
              ) : (
                <ImagePlus className="h-8 w-8 text-teal-600" aria-hidden="true" />
              )}
              <p className="mt-2.5 font-display text-base font-bold text-navy-900">
                {compressing ? "Compressing full + thumbnail WebP..." : "Click to select campus photos"}
              </p>
              <p className="mt-1 text-xs text-ink-600">
                Outputs 1600px full + 500px mobile grid thumbnail in WebP. Click any photo card to pick cover.
              </p>
              <input
                id={`${uid}-files`}
                type="file"
                accept="image/*"
                multiple
                className="sr-only"
                onChange={(e) => {
                  void handleFilesSelected(e.target.files);
                  e.target.value = "";
                }}
              />
            </label>

            {staged.length > 0 ? (
              <div className="space-y-3">
                <p className="text-xs font-semibold text-teal-700 tabular-nums">
                  Queue: {staged.length} photo(s) · Original {formatBytes(totalOrig)} → Full{" "}
                  {formatBytes(totalFull)} + Thumb {formatBytes(totalThumb)}
                </p>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {staged.map((photo, idx) => (
                    <div
                      key={photo.id}
                      className={`overflow-hidden rounded-xl border-2 bg-canvas ${
                        idx === coverIndex ? "border-gold-500" : "border-border-subtle"
                      }`}
                    >
                      <div className="relative aspect-[16/10] bg-subtle">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={photo.thumb.previewUrl}
                          alt={`Preview ${idx + 1}`}
                          className="h-full w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => setCoverIndex(idx)}
                          className={`absolute top-2 left-2 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                            idx === coverIndex
                              ? "bg-gold-500 text-navy-950"
                              : "bg-navy-900/80 text-white hover:bg-navy-900"
                          }`}
                        >
                          {idx === coverIndex ? "Cover" : "Set Cover"}
                        </button>
                        <button
                          type="button"
                          onClick={() => removeStaged(photo.id)}
                          aria-label={`Remove photo ${idx + 1}`}
                          className="absolute top-2 right-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-navy-900/85 text-white hover:bg-red-700"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                      <div className="space-y-1.5 p-3">
                        <p className="text-[11px] font-semibold text-teal-700 tabular-nums">
                          Full: {photo.full.width}px ({formatBytes(photo.full.bytes)}) · Thumb:{" "}
                          {photo.thumb.width}px ({formatBytes(photo.thumb.bytes)})
                        </p>
                        <input
                          type="text"
                          value={photo.caption}
                          onChange={(e) => {
                            const val = e.target.value;
                            setStaged((prev) =>
                              prev.map((item) =>
                                item.id === photo.id ? { ...item, caption: val } : item
                              )
                            );
                          }}
                          placeholder="Optional caption"
                          className="w-full rounded border border-border-subtle bg-surface px-2.5 py-1 text-xs"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            {uploadError ? (
              <p role="alert" className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
                {uploadError}
              </p>
            ) : null}

            {uploadStatus ? (
              <p role="status" className="flex items-start gap-2 rounded-lg border border-teal-600/30 bg-teal-100/50 px-4 py-3 text-sm font-medium text-navy-900">
                <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0 text-teal-700" aria-hidden="true" />
                <span>{uploadStatus}</span>
              </p>
            ) : null}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={uploading || compressing}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-teal-600 px-7 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-60"
              >
                {uploading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="h-4 w-4" aria-hidden="true" />
                    {configured ? "Publish Event Album" : "Test Dual-Size WebP Queue"}
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Existing Events Management Dashboard */}
          {configured && role ? (
            <section className="rounded-2xl border border-border-subtle bg-surface p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="font-display text-xl font-bold text-navy-900">
                  Published Albums ({events.length})
                </h2>
                {role === "super_admin" ? (
                  <div className="relative w-52">
                    <select
                      value={filterBranch}
                      onChange={(e) => setFilterBranch(e.target.value)}
                      className={`${inputClass} ssr-select pr-10 text-sm`}
                    >
                      <option value="all">All 5 Branches</option>
                      {ALL_BRANCHES.map((b) => (
                        <option key={b.slug} value={b.slug}>
                          {b.branchName}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-ink-600" aria-hidden="true" />
                  </div>
                ) : null}
              </div>

              {loadingEvents ? (
                <p className="mt-6 text-sm text-ink-600">Loading albums...</p>
              ) : events.length === 0 ? (
                <p className="mt-6 text-sm text-ink-600">No albums yet for this scope.</p>
              ) : (
                <div className="mt-6 space-y-4">
                  {events.map((ev) => {
                    const bObj = Array.isArray(ev.branches) ? ev.branches[0] : ev.branches;
                    return (
                      <article
                        key={ev.id}
                        className="flex flex-col gap-4 rounded-xl border border-border-subtle bg-canvas p-4 sm:flex-row sm:items-center"
                      >
                        <div className="h-20 w-32 shrink-0 overflow-hidden rounded-lg bg-subtle">
                          {ev.cover_photo_url ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={ev.cover_photo_url}
                              alt={ev.event_name}
                              className="h-full w-full object-cover"
                            />
                          ) : null}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-[11px] font-semibold tracking-wide text-teal-700 uppercase tabular-nums">
                            {bObj?.display_name ?? ""} · AY {ev.academic_year} · {ev.category} ·{" "}
                            {ev.gallery_photos?.length ?? 0} photos
                          </p>
                          <h3 className="truncate font-display text-base font-bold text-navy-900">
                            {ev.event_name}
                          </h3>
                          {ev.gallery_photos && ev.gallery_photos.length > 1 ? (
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {ev.gallery_photos.slice(0, 6).map((p, idx) => (
                                <button
                                  key={p.id}
                                  type="button"
                                  onClick={() => void setCoverPhoto(ev, p.thumbnail_url || p.public_url)}
                                  className="rounded border border-border-subtle bg-surface px-2 py-0.5 text-[10px] font-medium text-ink-700 hover:border-gold-500"
                                >
                                  Cover #{idx + 1}
                                </button>
                              ))}
                            </div>
                          ) : null}
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          {role === "super_admin" ? (
                            <button
                              type="button"
                              onClick={() => void toggleCentral(ev)}
                              className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                                ev.show_on_central
                                  ? "bg-gold-500 text-navy-950"
                                  : "border border-border-subtle bg-surface text-ink-700 hover:border-gold-500"
                              }`}
                            >
                              <Star className="h-3.5 w-3.5" aria-hidden="true" />
                              {ev.show_on_central ? "On Central" : "Feature"}
                            </button>
                          ) : null}
                          <button
                            type="button"
                            onClick={() => void deleteEvent(ev)}
                            aria-label={`Delete ${ev.event_name}`}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-red-200 bg-surface text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          ) : null}
        </div>
      )}
    </AdminShell>
  );
}
