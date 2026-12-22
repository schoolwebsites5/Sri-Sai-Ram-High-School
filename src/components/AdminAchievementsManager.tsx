"use client";

import { useCallback, useEffect, useId, useState, type FormEvent } from "react";
import { ChevronDown, Trash2 } from "lucide-react";
import { ALL_BRANCHES, isBranchSlug, type BranchSlug } from "@/config/branches";
import { SITE_CONFIG } from "@/config/site";
import { getSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { ACHIEVEMENT_CATEGORIES, type AchievementCategory } from "@/lib/types";
import { AdminShell } from "@/components/AdminShell";

interface AchievementRow {
  id: string;
  academic_year: string;
  category: AchievementCategory;
  title: string;
  subtitle: string;
  date_label: string;
  branches: { slug: BranchSlug; display_name: string } | Array<{ slug: BranchSlug; display_name: string }>;
}

export function AdminAchievementsManager() {
  const uid = useId();
  const configured = isSupabaseConfigured();
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [sessionEmail, setSessionEmail] = useState<string | null>(null);
  const [role, setRole] = useState<"super_admin" | "branch_admin" | null>(null);
  const [adminBranchSlug, setAdminBranchSlug] = useState<BranchSlug | null>(null);

  const [branchSlug, setBranchSlug] = useState<BranchSlug>("krishnanagar");
  const [academicYear, setAcademicYear] = useState<string>(SITE_CONFIG.currentAcademicYear);
  const [category, setCategory] = useState<AchievementCategory>("TS SSC");
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [studentOrTeam, setStudentOrTeam] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [items, setItems] = useState<AchievementRow[]>([]);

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
      } else if (r === "branch_admin" && typeof b === "string" && isBranchSlug(b)) {
        setRole("branch_admin");
        setAdminBranchSlug(b);
        setBranchSlug(b);
      }
    });
  }, []);

  const loadList = useCallback(async () => {
    if (!accessToken) return;
    const res = await fetch("/api/admin/achievements", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const json = await res.json();
    if (res.ok && json.ok) setItems(json.achievements ?? []);
  }, [accessToken]);

  useEffect(() => {
    if (!accessToken || !role) return;
    let cancelled = false;

    fetch("/api/admin/achievements", {
      headers: { Authorization: `Bearer ${accessToken}` },
    })
      .then((res) => res.json().then((json) => ({ ok: res.ok, json })))
      .then(({ ok, json }) => {
        if (!cancelled && ok && json.ok) setItems(json.achievements ?? []);
      })
      .catch(() => {
        // Ignore transient fetch errors
      });

    return () => {
      cancelled = true;
    };
  }, [accessToken, role]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setStatus(null);
    if (!accessToken) {
      setStatus("Sign in on /admin/gallery once Supabase env vars are configured to publish achievements.");
      return;
    }
    const res = await fetch("/api/admin/achievements", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        branchSlug,
        academicYear,
        category,
        title,
        subtitle,
        studentOrTeam: studentOrTeam || null,
        dateLabel: `AY ${academicYear}`,
      }),
    });
    const json = await res.json();
    if (!res.ok || !json.ok) {
      setError(json.error ?? "Failed to create achievement.");
      return;
    }
    setTitle("");
    setSubtitle("");
    setStudentOrTeam("");
    setStatus("Achievement published.");
    void loadList();
  }

  async function handleDelete(id: string) {
    if (!accessToken) return;
    const res = await fetch(`/api/admin/achievements/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (res.ok) void loadList();
  }

  const inputClass =
    "min-h-[46px] w-full rounded-lg border border-[#b9c0ca] bg-surface px-3.5 text-base text-ink-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20";

  return (
    <AdminShell
      role={role}
      branchSlug={adminBranchSlug}
      sessionEmail={sessionEmail}
    >
      {!configured ? (
        <div className="mb-6 rounded-xl border border-gold-500/45 bg-gold-100/80 p-4 text-sm text-navy-900">
          Connect Supabase in <code className="rounded bg-white px-1 py-0.5 text-xs">.env.local</code> and sign in via <strong>/admin/gallery</strong> to publish year-filtered SSC toppers, sports, and cultural achievements.
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-border-subtle bg-surface p-6 sm:p-8">
        <h1 className="font-display text-2xl font-bold text-navy-900">
          Add Student Achievement
        </h1>
        <div className="grid gap-4 sm:grid-cols-3">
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
                className={`${inputClass} ssr-select pr-10 disabled:bg-subtle`}
              >
                {ALL_BRANCHES.map((b) => (
                  <option key={b.slug} value={b.slug}>{b.branchName}</option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-ink-600" aria-hidden="true" />
            </div>
          </div>
          <div>
            <label htmlFor={`${uid}-year`} className="mb-1.5 block text-sm font-medium text-navy-900">
              Academic Year
            </label>
            <input id={`${uid}-year`} required value={academicYear} onChange={(e) => setAcademicYear(e.target.value)} className={`${inputClass} tabular-nums`} />
          </div>
          <div>
            <label htmlFor={`${uid}-cat`} className="mb-1.5 block text-sm font-medium text-navy-900">
              Category
            </label>
            <div className="relative">
              <select
                id={`${uid}-cat`}
                value={category}
                onChange={(e) => setCategory(e.target.value as AchievementCategory)}
                className={`${inputClass} ssr-select pr-10`}
              >
                {ACHIEVEMENT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-ink-600" aria-hidden="true" />
            </div>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={`${uid}-title`} className="mb-1.5 block text-sm font-medium text-navy-900">
              Title <span className="text-red-700">*</span>
            </label>
            <input id={`${uid}-title`} required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., 10/10 GPA in TS SSC" className={inputClass} />
          </div>
          <div>
            <label htmlFor={`${uid}-student`} className="mb-1.5 block text-sm font-medium text-navy-900">
              Student / Team Name
            </label>
            <input id={`${uid}-student`} value={studentOrTeam} onChange={(e) => setStudentOrTeam(e.target.value)} className={inputClass} />
          </div>
        </div>
        <div>
          <label htmlFor={`${uid}-sub`} className="mb-1.5 block text-sm font-medium text-navy-900">
            Description <span className="text-red-700">*</span>
          </label>
          <textarea
            id={`${uid}-sub`}
            required
            rows={2}
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            className="w-full rounded-lg border border-[#b9c0ca] bg-surface px-3.5 py-2.5 text-base text-ink-900 focus:border-teal-600 focus:outline-none"
          />
        </div>
        {error ? <p role="alert" className="text-sm font-medium text-red-700">{error}</p> : null}
        {status ? <p role="status" className="text-sm font-medium text-teal-700">{status}</p> : null}
        <button type="submit" className="inline-flex min-h-[46px] items-center rounded-full bg-teal-600 px-6 text-sm font-semibold text-white hover:bg-teal-700">
          Publish Achievement
        </button>
      </form>

      {items.length > 0 ? (
        <section className="mt-8 space-y-3">
          <h2 className="font-display text-lg font-bold text-navy-900">Published Achievements</h2>
          {items.map((item) => {
            const b = Array.isArray(item.branches) ? item.branches[0] : item.branches;
            return (
              <div key={item.id} className="flex items-start justify-between gap-4 rounded-xl border border-border-subtle bg-surface p-4">
                <div>
                  <p className="text-[11px] font-semibold text-teal-700 uppercase tabular-nums">
                    {b?.display_name ?? ""} · {item.category} · AY {item.academic_year}
                  </p>
                  <p className="font-display text-base font-bold text-navy-900">{item.title}</p>
                  <p className="mt-1 text-sm text-ink-600">{item.subtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleDelete(item.id)}
                  aria-label={`Delete ${item.title}`}
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-red-200 text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            );
          })}
        </section>
      ) : null}
    </AdminShell>
  );
}
