import { createHash } from "crypto";
import { NextResponse, type NextRequest } from "next/server";
import { isBranchSlug, BRANCH_REGISTRY } from "@/config/branches";
import { SITE_CONFIG } from "@/config/site";
import { checkEnquiryRateLimit } from "@/lib/rate-limit";
import { getSupabaseAdminClient, getSupabaseServerClient } from "@/lib/supabase/server";
import type { EnquiryPayload } from "@/lib/types";

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") ?? "local";
}

function hashIp(ip: string): string {
  const salt =
    process.env.SUPABASE_SECRET_KEY ??
    process.env.SUPABASE_SERVICE_ROLE_KEY ??
    "local-salt";
  return createHash("sha256")
    .update(`${ip}:${salt}`)
    .digest("hex")
    .slice(0, 16);
}

export async function POST(request: NextRequest) {
  let body: Partial<EnquiryPayload>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 }
    );
  }

  // Honeypot check — silently accept spam submissions without saving
  if (body.website && body.website.trim().length > 0) {
    return NextResponse.json({
      ok: true,
      message: "Thank you. Your enquiry has been received.",
      stored: "honeypot_ignored",
    });
  }

  // Sliding-window rate limit per IP
  const clientIp = getClientIp(request);
  const limit = checkEnquiryRateLimit(clientIp);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        ok: false,
        error: `Too many enquiry submissions. Please try again in ${limit.retryAfterSeconds} seconds.`,
      },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSeconds) },
      }
    );
  }

  const studentName = (body.studentName ?? "").trim();
  const parentName = (body.parentName ?? "").trim();
  const phone = (body.phone ?? "").trim();
  const email = (body.email ?? "").trim();
  const grade = (body.grade ?? "").trim();
  const locality = (body.locality ?? "").trim();
  const message = (body.message ?? "").trim();
  const rawBranchSlug = (body.branchSlug ?? "central").trim();

  if (!studentName || !parentName || !grade) {
    return NextResponse.json(
      { ok: false, error: "Please complete student name, parent name, and grade." },
      { status: 400 }
    );
  }

  const digitsOnly = phone.replace(/\D/g, "");
  if (digitsOnly.length < 10 || digitsOnly.length > 13) {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid 10-digit phone number." },
      { status: 400 }
    );
  }

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid email address." },
      { status: 400 }
    );
  }

  // Resolve branch display name dynamically from single-source registry
  const branchSlug = isBranchSlug(rawBranchSlug) ? rawBranchSlug : "central";
  const resolvedBranchName =
    branchSlug === "central"
      ? `${SITE_CONFIG.society.name} (All Campuses)`
      : `${SITE_CONFIG.schoolDisplayName} — ${BRANCH_REGISTRY[branchSlug].branchName}`;

  const source =
    body.source === "inline_form" || body.source === "central_form"
      ? body.source
      : "website_modal";

  const supabase = getSupabaseAdminClient() ?? getSupabaseServerClient();

  if (supabase) {
    let branchId: string | null = null;
    if (branchSlug !== "central") {
      const { data: branchRow } = await supabase
        .from("branches")
        .select("id")
        .eq("slug", branchSlug)
        .maybeSingle();
      branchId = branchRow?.id ?? null;
    }

    const { error } = await supabase.from("enquiries").insert({
      branch_id: branchId,
      branch_slug: branchSlug,
      branch_name: resolvedBranchName,
      admission_year: SITE_CONFIG.activeAdmissionYear,
      student_name: studentName.slice(0, 120),
      parent_name: parentName.slice(0, 120),
      phone: digitsOnly,
      email: email ? email.slice(0, 160) : null,
      grade: grade.slice(0, 60),
      locality: locality ? locality.slice(0, 160) : null,
      message: message ? message.slice(0, 1000) : null,
      source,
      ip_hash: hashIp(clientIp),
    });

    if (error) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Could not save your enquiry right now. Please try again shortly.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      stored: "supabase",
      branchName: resolvedBranchName,
      admissionYear: SITE_CONFIG.activeAdmissionYear,
      message: `Thank you, ${parentName}. Your AY ${SITE_CONFIG.activeAdmissionYear} enquiry for ${resolvedBranchName} has been recorded.`,
    });
  }

  // Local preview mode (Supabase env variables not yet configured)
  return NextResponse.json({
    ok: true,
    stored: "preview_mode",
    branchName: resolvedBranchName,
    admissionYear: SITE_CONFIG.activeAdmissionYear,
    message: `Preview confirmed for ${resolvedBranchName} (AY ${SITE_CONFIG.activeAdmissionYear}). Connect Supabase env variables in .env.local to persist submissions.`,
  });
}
