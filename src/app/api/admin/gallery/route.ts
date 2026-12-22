import { NextResponse, type NextRequest } from "next/server";
import { isBranchSlug } from "@/config/branches";
import {
  canAdminManageBranch,
  requireAdminUser,
  resolveBranchIdBySlug,
} from "@/lib/supabase/admin-auth";
import { GALLERY_CATEGORIES, type GalleryCategory } from "@/lib/types";
import { slugifySegment } from "@/lib/webp";

export async function GET(request: NextRequest) {
  const auth = await requireAdminUser(request);
  if (!auth.ok) return auth.response;

  const { admin } = auth;
  const branchParam = request.nextUrl.searchParams.get("branch");

  let query = admin.supabase
    .from("gallery_events")
    .select(
      `
      id,
      branch_id,
      academic_year,
      event_name,
      slug,
      category,
      event_date,
      description,
      cover_photo_url,
      show_on_central,
      is_published,
      branches!inner ( slug, display_name ),
      gallery_photos (
        id,
        event_id,
        storage_path,
        public_url,
        thumbnail_path,
        thumbnail_url,
        caption,
        alt_text,
        width,
        height,
        sort_order
      )
    `
    )
    .order("event_date", { ascending: false });

  if (admin.role === "branch_admin" && admin.branchSlug) {
    query = query.eq("branches.slug", admin.branchSlug);
  } else if (branchParam && isBranchSlug(branchParam)) {
    query = query.eq("branches.slug", branchParam);
  }

  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    ok: true,
    role: admin.role,
    branchSlug: admin.branchSlug,
    events: data ?? [],
  });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminUser(request);
  if (!auth.ok) return auth.response;

  const { admin } = auth;
  let body: {
    branchSlug?: string;
    academicYear?: string;
    eventName?: string;
    category?: string;
    eventDate?: string;
    description?: string;
    showOnCentral?: boolean;
    coverPhotoUrl?: string | null;
    photos?: Array<{
      storagePath: string;
      publicUrl: string;
      thumbnailPath?: string | null;
      thumbnailUrl?: string | null;
      caption?: string;
      altText?: string;
      width?: number;
      height?: number;
      sizeBytes?: number;
      thumbSizeBytes?: number;
      sortOrder?: number;
    }>;
  };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON body." }, { status: 400 });
  }

  const branchSlug = (body.branchSlug ?? "").trim();
  if (!isBranchSlug(branchSlug)) {
    return NextResponse.json({ ok: false, error: "Valid branchSlug is required." }, { status: 400 });
  }

  if (!canAdminManageBranch(admin, branchSlug)) {
    return NextResponse.json(
      { ok: false, error: `Forbidden: branch_admin cannot create events for ${branchSlug}.` },
      { status: 403 }
    );
  }

  const eventName = (body.eventName ?? "").trim();
  const academicYear = (body.academicYear ?? "").trim();
  const eventDate = (body.eventDate ?? "").trim();
  const category = (body.category ?? "Celebrations") as GalleryCategory;

  if (!eventName || !academicYear || !eventDate) {
    return NextResponse.json(
      { ok: false, error: "eventName, academicYear, and eventDate are required." },
      { status: 400 }
    );
  }

  if (!GALLERY_CATEGORIES.includes(category)) {
    return NextResponse.json({ ok: false, error: "Invalid category." }, { status: 400 });
  }

  const branchId = await resolveBranchIdBySlug(admin.supabase, branchSlug);
  if (!branchId) {
    return NextResponse.json(
      { ok: false, error: `Branch "${branchSlug}" not found in database.` },
      { status: 404 }
    );
  }

  // Only super_admin may feature an event on the central site
  const allowCentral = admin.role === "super_admin" ? Boolean(body.showOnCentral) : false;
  const photos = Array.isArray(body.photos) ? body.photos : [];
  const coverUrl =
    body.coverPhotoUrl ??
    photos[0]?.thumbnailUrl ??
    photos[0]?.publicUrl ??
    null;

  const slug = `${slugifySegment(eventName)}-${Date.now().toString(36).slice(-4)}`;

  const { data: eventRow, error: eventErr } = await admin.supabase
    .from("gallery_events")
    .insert({
      branch_id: branchId,
      academic_year: academicYear,
      event_name: eventName.slice(0, 140),
      slug,
      category,
      event_date: eventDate,
      description: body.description?.trim() || null,
      cover_photo_url: coverUrl,
      show_on_central: allowCentral,
      is_featured_central: allowCentral,
      is_published: true,
      created_by: admin.userId,
    })
    .select("id, slug, branch_id")
    .single();

  if (eventErr || !eventRow) {
    return NextResponse.json(
      { ok: false, error: eventErr?.message ?? "Failed to create event." },
      { status: 500 }
    );
  }

  if (photos.length > 0) {
    // Enforce storage path prefix ownership server-side too
    for (const p of photos) {
      if (!p.storagePath.startsWith(`${branchSlug}/`)) {
        return NextResponse.json(
          { ok: false, error: "Invalid storage path prefix for target branch." },
          { status: 400 }
        );
      }
    }

    const { error: photosErr } = await admin.supabase.from("gallery_photos").insert(
      photos.map((p, idx) => ({
        event_id: eventRow.id,
        storage_path: p.storagePath,
        public_url: p.publicUrl,
        thumbnail_path: p.thumbnailPath ?? null,
        thumbnail_url: p.thumbnailUrl ?? p.publicUrl,
        caption: p.caption?.trim() || eventName,
        alt_text: p.altText?.trim() || `${eventName} — photo ${idx + 1}`,
        width: p.width ?? 1600,
        height: p.height ?? 1000,
        size_bytes: p.sizeBytes ?? null,
        thumb_size_bytes: p.thumbSizeBytes ?? null,
        sort_order: p.sortOrder ?? idx,
      }))
    );

    if (photosErr) {
      return NextResponse.json({ ok: false, error: photosErr.message }, { status: 500 });
    }
  }

  return NextResponse.json({ ok: true, id: eventRow.id, slug: eventRow.slug }, { status: 201 });
}
