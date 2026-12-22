import { NextResponse, type NextRequest } from "next/server";
import { isBranchSlug } from "@/config/branches";
import {
  canAdminManageBranch,
  requireAdminUser,
} from "@/lib/supabase/admin-auth";
import { getStorageBucket } from "@/lib/supabase/server";
import { GALLERY_CATEGORIES, type GalleryCategory } from "@/lib/types";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminUser(request);
  if (!auth.ok) return auth.response;

  const { id } = await params;
  const { admin } = auth;

  const { data: existing, error: fetchErr } = await admin.supabase
    .from("gallery_events")
    .select("id, branches!inner ( slug )")
    .eq("id", id)
    .maybeSingle();

  if (fetchErr || !existing) {
    return NextResponse.json({ ok: false, error: "Event not found." }, { status: 404 });
  }

  const branchJoin = Array.isArray(existing.branches)
    ? existing.branches[0]
    : existing.branches;
  const branchSlug = branchJoin?.slug;

  if (!branchSlug || !isBranchSlug(branchSlug) || !canAdminManageBranch(admin, branchSlug)) {
    return NextResponse.json({ ok: false, error: "Forbidden." }, { status: 403 });
  }

  let body: {
    eventName?: string;
    academicYear?: string;
    eventDate?: string;
    category?: string;
    description?: string | null;
    coverPhotoUrl?: string | null;
    showOnCentral?: boolean;
    isPublished?: boolean;
  };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON body." }, { status: 400 });
  }

  const updatePayload: Record<string, unknown> = {};
  if (typeof body.eventName === "string" && body.eventName.trim()) {
    updatePayload.event_name = body.eventName.trim().slice(0, 140);
  }
  if (typeof body.academicYear === "string" && body.academicYear.trim()) {
    updatePayload.academic_year = body.academicYear.trim();
  }
  if (typeof body.eventDate === "string" && body.eventDate.trim()) {
    updatePayload.event_date = body.eventDate.trim();
  }
  if (typeof body.category === "string") {
    if (!GALLERY_CATEGORIES.includes(body.category as GalleryCategory)) {
      return NextResponse.json({ ok: false, error: "Invalid category." }, { status: 400 });
    }
    updatePayload.category = body.category;
  }
  if ("description" in body) {
    updatePayload.description = body.description?.trim() || null;
  }
  if ("coverPhotoUrl" in body) {
    updatePayload.cover_photo_url = body.coverPhotoUrl || null;
  }
  if (typeof body.isPublished === "boolean") {
    updatePayload.is_published = body.isPublished;
  }

  if (typeof body.showOnCentral === "boolean") {
    if (admin.role !== "super_admin") {
      return NextResponse.json(
        { ok: false, error: "Only super_admin may toggle show_on_central." },
        { status: 403 }
      );
    }
    updatePayload.show_on_central = body.showOnCentral;
    updatePayload.is_featured_central = body.showOnCentral;
  }

  const { error: updateErr } = await admin.supabase
    .from("gallery_events")
    .update(updatePayload)
    .eq("id", id);

  if (updateErr) {
    return NextResponse.json({ ok: false, error: updateErr.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, id });
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminUser(request);
  if (!auth.ok) return auth.response;

  const { id } = await params;
  const { admin } = auth;

  const { data: existing, error: fetchErr } = await admin.supabase
    .from("gallery_events")
    .select(
      `
      id,
      branches!inner ( slug ),
      gallery_photos ( storage_path, thumbnail_path )
    `
    )
    .eq("id", id)
    .maybeSingle();

  if (fetchErr || !existing) {
    return NextResponse.json({ ok: false, error: "Event not found." }, { status: 404 });
  }

  const branchJoin = Array.isArray(existing.branches)
    ? existing.branches[0]
    : existing.branches;
  const branchSlug = branchJoin?.slug;

  if (!branchSlug || !isBranchSlug(branchSlug) || !canAdminManageBranch(admin, branchSlug)) {
    return NextResponse.json({ ok: false, error: "Forbidden." }, { status: 403 });
  }

  const rawPhotos = Array.isArray(existing.gallery_photos)
    ? existing.gallery_photos
    : [];
  const pathsToDelete = rawPhotos
    .flatMap((p) => [p.storage_path, p.thumbnail_path])
    .filter((p): p is string => Boolean(p));

  if (pathsToDelete.length > 0) {
    await admin.supabase.storage.from(getStorageBucket()).remove(pathsToDelete);
  }

  const { error: deleteErr } = await admin.supabase
    .from("gallery_events")
    .delete()
    .eq("id", id);

  if (deleteErr) {
    return NextResponse.json({ ok: false, error: deleteErr.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, deletedId: id });
}
