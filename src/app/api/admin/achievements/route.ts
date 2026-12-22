import { NextResponse, type NextRequest } from "next/server";
import { isBranchSlug } from "@/config/branches";
import {
  canAdminManageBranch,
  requireAdminUser,
  resolveBranchIdBySlug,
} from "@/lib/supabase/admin-auth";
import { ACHIEVEMENT_CATEGORIES, type AchievementCategory } from "@/lib/types";

export async function GET(request: NextRequest) {
  const auth = await requireAdminUser(request);
  if (!auth.ok) return auth.response;

  const { admin } = auth;
  let query = admin.supabase
    .from("achievements")
    .select(
      `
      id,
      branch_id,
      academic_year,
      category,
      title,
      subtitle,
      student_or_team,
      date_label,
      is_published,
      branches!inner ( slug, display_name )
    `
    )
    .order("academic_year", { ascending: false });

  if (admin.role === "branch_admin" && admin.branchSlug) {
    query = query.eq("branches.slug", admin.branchSlug);
  }

  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    ok: true,
    role: admin.role,
    branchSlug: admin.branchSlug,
    achievements: data ?? [],
  });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminUser(request);
  if (!auth.ok) return auth.response;

  const { admin } = auth;
  let body: {
    branchSlug?: string;
    academicYear?: string;
    category?: string;
    title?: string;
    subtitle?: string;
    studentOrTeam?: string | null;
    dateLabel?: string;
  };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON body." }, { status: 400 });
  }

  const branchSlug = (body.branchSlug ?? "").trim();
  const academicYear = (body.academicYear ?? "").trim();
  const title = (body.title ?? "").trim();
  const subtitle = (body.subtitle ?? "").trim();
  const category = (body.category ?? "TS SSC") as AchievementCategory;

  if (!isBranchSlug(branchSlug) || !canAdminManageBranch(admin, branchSlug)) {
    return NextResponse.json({ ok: false, error: "Forbidden for this branch." }, { status: 403 });
  }
  if (!academicYear || !title || !subtitle) {
    return NextResponse.json(
      { ok: false, error: "academicYear, title, and subtitle are required." },
      { status: 400 }
    );
  }
  if (!ACHIEVEMENT_CATEGORIES.includes(category)) {
    return NextResponse.json({ ok: false, error: "Invalid category." }, { status: 400 });
  }

  const branchId = await resolveBranchIdBySlug(admin.supabase, branchSlug);
  if (!branchId) {
    return NextResponse.json({ ok: false, error: "Branch not found." }, { status: 404 });
  }

  const { data, error } = await admin.supabase
    .from("achievements")
    .insert({
      branch_id: branchId,
      academic_year: academicYear,
      category,
      title: title.slice(0, 180),
      subtitle: subtitle.slice(0, 800),
      student_or_team: body.studentOrTeam?.trim() || null,
      date_label: body.dateLabel?.trim() || `AY ${academicYear}`,
      is_published: true,
      created_by: admin.userId,
    })
    .select("id")
    .single();

  if (error || !data) {
    return NextResponse.json(
      { ok: false, error: error?.message ?? "Failed to create achievement." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true, id: data.id }, { status: 201 });
}
