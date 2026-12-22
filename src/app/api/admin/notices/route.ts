import { NextResponse, type NextRequest } from "next/server";
import { isBranchSlug } from "@/config/branches";
import {
  canAdminManageBranch,
  requireAdminUser,
  resolveBranchIdBySlug,
} from "@/lib/supabase/admin-auth";
import { NOTICE_CATEGORIES, type NoticeCategory } from "@/lib/types";

export async function GET(request: NextRequest) {
  const auth = await requireAdminUser(request);
  if (!auth.ok) return auth.response;

  const { admin } = auth;
  const { data, error } = await admin.supabase
    .from("notices")
    .select(
      `
      id,
      branch_id,
      title,
      category,
      summary,
      attachment_url,
      published_date,
      is_published,
      branches ( slug, display_name )
    `
    )
    .order("published_date", { ascending: false });

  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }

  const filtered = (data ?? []).filter((row) => {
    if (admin.role === "super_admin") return true;
    const branchJoin = Array.isArray(row.branches) ? row.branches[0] : row.branches;
    return branchJoin?.slug === admin.branchSlug;
  });

  return NextResponse.json({
    ok: true,
    role: admin.role,
    branchSlug: admin.branchSlug,
    notices: filtered,
  });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminUser(request);
  if (!auth.ok) return auth.response;

  const { admin } = auth;
  let body: {
    branchSlug?: string;
    title?: string;
    category?: string;
    summary?: string;
    publishedDate?: string;
    attachmentUrl?: string | null;
  };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON body." }, { status: 400 });
  }

  const rawBranch = (body.branchSlug ?? "central").trim();
  const title = (body.title ?? "").trim();
  const summary = (body.summary ?? "").trim();
  const category = (body.category ?? "Circular") as NoticeCategory;

  if (!title || !summary) {
    return NextResponse.json(
      { ok: false, error: "title and summary are required." },
      { status: 400 }
    );
  }
  if (!NOTICE_CATEGORIES.includes(category)) {
    return NextResponse.json({ ok: false, error: "Invalid category." }, { status: 400 });
  }

  let branchId: string | null = null;
  if (rawBranch === "central") {
    if (admin.role !== "super_admin") {
      return NextResponse.json(
        { ok: false, error: "Only super_admin may publish central notices." },
        { status: 403 }
      );
    }
  } else {
    if (!isBranchSlug(rawBranch) || !canAdminManageBranch(admin, rawBranch)) {
      return NextResponse.json({ ok: false, error: "Forbidden for this branch." }, { status: 403 });
    }
    branchId = await resolveBranchIdBySlug(admin.supabase, rawBranch);
    if (!branchId) {
      return NextResponse.json({ ok: false, error: "Branch not found." }, { status: 404 });
    }
  }

  const { data, error } = await admin.supabase
    .from("notices")
    .insert({
      branch_id: branchId,
      title: title.slice(0, 180),
      category,
      summary: summary.slice(0, 1200),
      attachment_url: body.attachmentUrl?.trim() || null,
      published_date: body.publishedDate || new Date().toISOString().slice(0, 10),
      is_published: true,
      created_by: admin.userId,
    })
    .select("id")
    .single();

  if (error || !data) {
    return NextResponse.json({ ok: false, error: error?.message ?? "Failed to create notice." }, { status: 500 });
  }

  return NextResponse.json({ ok: true, id: data.id }, { status: 201 });
}
