import "server-only";
import { NextResponse, type NextRequest } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { isBranchSlug, type BranchSlug } from "@/config/branches";
import { getSupabaseAdminClient, getSupabaseUserClient } from "@/lib/supabase/server";

export type AdminRole = "super_admin" | "branch_admin";

export interface AuthenticatedAdmin {
  userId: string;
  email: string;
  role: AdminRole;
  /** Non-null strictly for `branch_admin`; null for `super_admin` */
  branchSlug: BranchSlug | null;
  accessToken: string;
  supabase: SupabaseClient;
}

/**
 * Verifies the caller's Supabase Auth JWT live against Supabase Auth and reads
 * role/branch claims STRICTLY from server-managed `app_metadata`
 * (NEVER `user_metadata`, and NEVER trusting `proxy.ts` alone).
 */
export async function requireAdminUser(
  request: NextRequest
): Promise<
  | { ok: true; admin: AuthenticatedAdmin }
  | { ok: false; response: NextResponse }
> {
  const authHeader = request.headers.get("authorization");
  const token = authHeader?.startsWith("Bearer ")
    ? authHeader.slice(7).trim()
    : null;

  if (!token) {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, error: "Authentication required. Sign in again." },
        { status: 401 }
      ),
    };
  }

  const userClient = getSupabaseUserClient(token);
  if (!userClient) {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, error: "Supabase credentials are not configured on the server." },
        { status: 503 }
      ),
    };
  }

  const { data, error } = await userClient.auth.getUser(token);
  if (error || !data.user) {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, error: "Invalid or expired session token." },
        { status: 401 }
      ),
    };
  }

  // Strictly read server-controlled app_metadata (never user_metadata)
  const rawRole = data.user.app_metadata?.role;
  const rawBranch = data.user.app_metadata?.branch_slug;

  if (rawRole === "super_admin") {
    return {
      ok: true,
      admin: {
        userId: data.user.id,
        email: data.user.email ?? "",
        role: "super_admin",
        branchSlug: null,
        accessToken: token,
        supabase: userClient,
      },
    };
  }

  if (rawRole === "branch_admin" && typeof rawBranch === "string" && isBranchSlug(rawBranch)) {
    return {
      ok: true,
      admin: {
        userId: data.user.id,
        email: data.user.email ?? "",
        role: "branch_admin",
        branchSlug: rawBranch,
        accessToken: token,
        supabase: userClient,
      },
    };
  }

  return {
    ok: false,
    response: NextResponse.json(
      {
        ok: false,
        error:
          "Forbidden: account lacks a valid app_metadata.role (super_admin or branch_admin with branch_slug).",
      },
      { status: 403 }
    ),
  };
}

export function canAdminManageBranch(
  admin: AuthenticatedAdmin,
  branchSlug: BranchSlug
): boolean {
  return admin.role === "super_admin" || admin.branchSlug === branchSlug;
}

/**
 * Helper to look up a branch row id using the caller's RLS client (or admin fallback).
 */
export async function resolveBranchIdBySlug(
  supabase: SupabaseClient,
  branchSlug: BranchSlug
): Promise<string | null> {
  const reader = getSupabaseAdminClient() ?? supabase;
  const { data } = await reader
    .from("branches")
    .select("id")
    .eq("slug", branchSlug)
    .maybeSingle();
  return data?.id ?? null;
}
