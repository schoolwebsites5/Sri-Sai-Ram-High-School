import { NextResponse, type NextRequest } from "next/server";
import { isBranchSlug } from "@/config/branches";
import { isValidSlotForScope } from "@/config/photo-slots";
import { canAdminManageBranch, requireAdminUser } from "@/lib/supabase/admin-auth";
import { getStorageBucket } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const auth = await requireAdminUser(request);
  if (!auth.ok) return auth.response;

  const { admin } = auth;
  const requestedScope = request.nextUrl.searchParams.get("scope");

  let query = admin.supabase
    .from("site_photos")
    .select("id, scope, slot_key, storage_path, public_url, thumbnail_path, thumbnail_url, alt_text, updated_at");

  if (admin.role === "branch_admin" && admin.branchSlug) {
    query = query.eq("scope", admin.branchSlug);
  } else if (requestedScope && (requestedScope === "central" || isBranchSlug(requestedScope))) {
    query = query.eq("scope", requestedScope);
  }

  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    ok: true,
    role: admin.role,
    branchSlug: admin.branchSlug,
    photos: data ?? [],
  });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminUser(request);
  if (!auth.ok) return auth.response;

  const { admin } = auth;
  let body: {
    scope?: string;
    slotKey?: string;
    storagePath?: string;
    publicUrl?: string;
    thumbnailPath?: string | null;
    thumbnailUrl?: string | null;
    altText?: string;
  };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON body." }, { status: 400 });
  }

  const scope = (body.scope ?? "").trim();
  const slotKey = (body.slotKey ?? "").trim();
  const storagePath = (body.storagePath ?? "").trim();
  const publicUrl = (body.publicUrl ?? "").trim();

  if (scope !== "central" && !isBranchSlug(scope)) {
    return NextResponse.json({ ok: false, error: "Invalid scope." }, { status: 400 });
  }
  if (scope === "central" && admin.role !== "super_admin") {
    return NextResponse.json(
      { ok: false, error: "Only super_admin can update Central Society photos." },
      { status: 403 }
    );
  }
  if (scope !== "central" && !canAdminManageBranch(admin, scope)) {
    return NextResponse.json(
      { ok: false, error: `Forbidden: cannot update photos for ${scope}.` },
      { status: 403 }
    );
  }
  if (!isValidSlotForScope(scope, slotKey)) {
    return NextResponse.json({ ok: false, error: "Invalid slotKey for this scope." }, { status: 400 });
  }
  if (!storagePath || !publicUrl) {
    return NextResponse.json(
      { ok: false, error: "storagePath and publicUrl are required." },
      { status: 400 }
    );
  }
  if (scope !== "central" && !storagePath.startsWith(`${scope}/`)) {
    return NextResponse.json(
      { ok: false, error: "Storage path must start with the branch slug folder." },
      { status: 400 }
    );
  }

  // Delete previous file(s) on replace so Storage stays clean
  const { data: existing } = await admin.supabase
    .from("site_photos")
    .select("storage_path, thumbnail_path")
    .eq("scope", scope)
    .eq("slot_key", slotKey)
    .maybeSingle();

  const { data, error } = await admin.supabase
    .from("site_photos")
    .upsert(
      {
        scope,
        slot_key: slotKey,
        storage_path: storagePath,
        public_url: publicUrl,
        thumbnail_path: body.thumbnailPath ?? null,
        thumbnail_url: body.thumbnailUrl ?? publicUrl,
        alt_text: (body.altText ?? "").trim(),
        updated_by: admin.userId,
      },
      { onConflict: "scope,slot_key" }
    )
    .select("id, scope, slot_key, public_url, thumbnail_url, alt_text, updated_at")
    .single();

  if (error || !data) {
    return NextResponse.json({ ok: false, error: error?.message ?? "Failed to save slot photo." }, { status: 500 });
  }

  if (existing) {
    const oldPaths = [existing.storage_path, existing.thumbnail_path].filter(
      (p): p is string => Boolean(p) && p !== storagePath && p !== body.thumbnailPath
    );
    if (oldPaths.length > 0) {
      await admin.supabase.storage.from(getStorageBucket()).remove(oldPaths);
    }
  }

  return NextResponse.json({ ok: true, photo: data });
}

export async function DELETE(request: NextRequest) {
  const auth = await requireAdminUser(request);
  if (!auth.ok) return auth.response;

  const { admin } = auth;
  const scope = (request.nextUrl.searchParams.get("scope") ?? "").trim();
  const slotKey = (request.nextUrl.searchParams.get("slotKey") ?? "").trim();

  if (scope !== "central" && !isBranchSlug(scope)) {
    return NextResponse.json({ ok: false, error: "Invalid scope." }, { status: 400 });
  }
  if (scope === "central" && admin.role !== "super_admin") {
    return NextResponse.json({ ok: false, error: "Forbidden." }, { status: 403 });
  }
  if (scope !== "central" && !canAdminManageBranch(admin, scope)) {
    return NextResponse.json({ ok: false, error: "Forbidden." }, { status: 403 });
  }

  const { data: existing } = await admin.supabase
    .from("site_photos")
    .select("storage_path, thumbnail_path")
    .eq("scope", scope)
    .eq("slot_key", slotKey)
    .maybeSingle();

  if (existing) {
    const paths = [existing.storage_path, existing.thumbnail_path].filter(
      (p): p is string => Boolean(p)
    );
    if (paths.length > 0) {
      await admin.supabase.storage.from(getStorageBucket()).remove(paths);
    }
  }

  const { error } = await admin.supabase
    .from("site_photos")
    .delete()
    .eq("scope", scope)
    .eq("slot_key", slotKey);

  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
