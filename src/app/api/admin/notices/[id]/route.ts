import { NextResponse, type NextRequest } from "next/server";
import { isBranchSlug } from "@/config/branches";
import { canAdminManageBranch, requireAdminUser } from "@/lib/supabase/admin-auth";

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminUser(request);
  if (!auth.ok) return auth.response;

  const { id } = await params;
  const { admin } = auth;

  const { data: existing, error: fetchErr } = await admin.supabase
    .from("notices")
    .select("id, branch_id, branches ( slug )")
    .eq("id", id)
    .maybeSingle();

  if (fetchErr || !existing) {
    return NextResponse.json({ ok: false, error: "Notice not found." }, { status: 404 });
  }

  const branchJoin = Array.isArray(existing.branches)
    ? existing.branches[0]
    : existing.branches;
  const slug = branchJoin?.slug;

  if (!existing.branch_id && admin.role !== "super_admin") {
    return NextResponse.json({ ok: false, error: "Forbidden." }, { status: 403 });
  }
  if (slug && isBranchSlug(slug) && !canAdminManageBranch(admin, slug)) {
    return NextResponse.json({ ok: false, error: "Forbidden." }, { status: 403 });
  }

  const { error } = await admin.supabase.from("notices").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, deletedId: id });
}
