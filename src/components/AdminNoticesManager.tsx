"use client";

import { useCallback, useEffect, useId, useState, type FormEvent } from "react";
import { ChevronDown, Trash2 } from "lucide-react";
import { ALL_BRANCHES, isBranchSlug, type BranchSlug } from "@/config/branches";
import { getSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { NOTICE_CATEGORIES, type NoticeCategory } from "@/lib/types";
import { AdminShell } from "@/components/AdminShell";

interface NoticeRow {
  id: string;
  title: string;
  category: NoticeCategory;
  summary: string;
  published_date: string;
  branches: { slug: BranchSlug; display_name: string } | Array<{ slug: BranchSlug; display_name: string }> | null;
}

export function AdminNoticesManager() {
  const uid = useId();
  const configured = isSupabaseConfigured();
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [sessionEmail, setSessionEmail] = useState<string | null>(null);
  const [role, setRole] = useState<"super_admin" | "branch_admin" | null>(null);
  const [adminBranchSlug, setAdminBranchSlug] = useState<BranchSlug | null>(null);

  const [branchSlug, setBranchSlug] = useState<string>("central");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<NoticeCategory>("Circular");
  const [summary, setSummary] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notices, setNotices] = useState<NoticeRow[]>([]);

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
    const res = await fetch("/api/admin/notices", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const json = await res.json();
    if (res.ok && json.ok) setNotices(json.notices ?? []);
  }, [accessToken]);

  useEffect(() => {
    if (!accessToken || !role) return;
    let cancelled = false;

    fetch("/api/admin/notices", {
      headers: { Authorization: `Bearer ${accessToken}` },
    })
      .then((res) => res.json().then((json) => ({ ok: res.ok, json })))
      .then(({ ok, json }) => {
        if (!cancelled && ok && json.ok) setNotices(json.notices ?? []);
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
      setStatus("Sign in on /admin/gallery once Supabase env vars are configured to publish notices.");
      return;
    }
    const res = await fetch("/api/admin/notices", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ branchSlug, title, category, summary }),
    });
    const json = await res.json();
    if (!res.ok || !json.ok) {
      setError(json.error ?? "Failed to create notice.");
      return;
    }
    setTitle("");
    setSummary("");
    setStatus("Notice published.");
    void loadList();
  }

  async function handleDelete(id: string) {
    if (!accessToken) return;
    const res = await fetch(`/api/admin/notices/${id}`, {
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
          Connect Supabase in <code className="rounded bg-white px-1 py-0.5 text-xs">.env.local</code> and sign in via <strong>/admin/gallery</strong> to publish live branch or central notices.
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-border-subtle bg-surface p-6 sm:p-8">
        <h1 className="font-display text-2xl font-bold text-navy-900">
          Publish Notice / Circular
        </h1>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={`${uid}-scope`} className="mb-1.5 block text-sm font-medium text-navy-900">
              Scope
            </label>
            <div className="relative">
              <select
                id={`${uid}-scope`}
                value={branchSlug}
                disabled={role === "branch_admin"}
                onChange={(e) => setBranchSlug(e.target.value)}
                className={`${inputClass} ssr-select pr-10 disabled:bg-subtle`}
              >
                {role !== "branch_admin" ? (
                  <option value="central">Central (All 5 Campuses)</option>
                ) : null}
                {ALL_BRANCHES.map((b) => (
                  <option key={b.slug} value={b.slug}>{b.branchName}</option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-ink-600" aria-hidden="true" />
            </div>
          </div>
          <div>
            <label htmlFor={`${uid}-cat`} className="mb-1.5 block text-sm font-medium text-navy-900">
              Category
            </label>
            <div className="relative">
              <select
                id={`${uid}-cat`}
                value={category}
                onChange={(e) => setCategory(e.target.value as NoticeCategory)}
                className={`${inputClass} ssr-select pr-10`}
              >
                {NOTICE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-ink-600" aria-hidden="true" />
            </div>
          </div>
        </div>
        <div>
          <label htmlFor={`${uid}-title`} className="mb-1.5 block text-sm font-medium text-navy-900">
            Headline <span className="text-red-700">*</span>
          </label>
          <input id={`${uid}-title`} required value={title} onChange={(e) => setTitle(e.target.value)} className={inputClass} />
        </div>
        <div>
          <label htmlFor={`${uid}-summary`} className="mb-1.5 block text-sm font-medium text-navy-900">
            Summary <span className="text-red-700">*</span>
          </label>
          <textarea
            id={`${uid}-summary`}
            required
            rows={3}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            className="w-full rounded-lg border border-[#b9c0ca] bg-surface px-3.5 py-2.5 text-base text-ink-900 focus:border-teal-600 focus:outline-none"
          />
        </div>
        {error ? <p role="alert" className="text-sm font-medium text-red-700">{error}</p> : null}
        {status ? <p role="status" className="text-sm font-medium text-teal-700">{status}</p> : null}
        <button type="submit" className="inline-flex min-h-[46px] items-center rounded-full bg-teal-600 px-6 text-sm font-semibold text-white hover:bg-teal-700">
          Publish Notice
        </button>
      </form>

      {notices.length > 0 ? (
        <section className="mt-8 space-y-3">
          <h2 className="font-display text-lg font-bold text-navy-900">Existing Notices</h2>
          {notices.map((n) => {
            const b = Array.isArray(n.branches) ? n.branches[0] : n.branches;
            return (
              <div key={n.id} className="flex items-start justify-between gap-4 rounded-xl border border-border-subtle bg-surface p-4">
                <div>
                  <p className="text-[11px] font-semibold text-teal-700 uppercase">
                    {b?.display_name ?? "Central"} · {n.category} · {n.published_date}
                  </p>
                  <p className="font-display text-base font-bold text-navy-900">{n.title}</p>
                  <p className="mt-1 text-sm text-ink-600">{n.summary}</p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleDelete(n.id)}
                  aria-label={`Delete ${n.title}`}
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
