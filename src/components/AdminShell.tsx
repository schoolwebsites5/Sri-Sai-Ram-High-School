"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, Award, Bell, Images, LayoutTemplate, LogOut } from "lucide-react";
import { SchoolCrest } from "@/components/BrandMarks";
import type { BranchSlug } from "@/config/branches";

const ADMIN_TABS = [
  { href: "/admin/photos", label: "Site Photos", icon: LayoutTemplate },
  { href: "/admin/gallery", label: "Event Gallery", icon: Images },
  { href: "/admin/notices", label: "Notices", icon: Bell },
  { href: "/admin/achievements", label: "Achievements", icon: Award },
];

export function AdminShell({
  role,
  branchSlug,
  sessionEmail,
  onSignOut,
  children,
}: {
  role: "super_admin" | "branch_admin" | null;
  branchSlug: BranchSlug | null;
  sessionEmail: string | null;
  onSignOut?: () => void;
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-canvas">
      <header className="border-b border-border-subtle bg-navy-900 text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <SchoolCrest className="h-9 w-auto" onDark priority />
            <div>
              <p className="font-display text-sm font-bold sm:text-base">
                Sri Sai Ram Staff Console
              </p>
              <p className="text-[11px] text-gold-400">
                {role === "super_admin"
                  ? "Super Admin — All 5 Branches"
                  : role === "branch_admin" && branchSlug
                  ? `Branch Admin — ${branchSlug}`
                  : "Branch-Scoped RBAC (Supabase app_metadata)"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {sessionEmail ? (
              <span className="hidden text-xs text-white/75 md:inline">
                {sessionEmail}
              </span>
            ) : null}
            {sessionEmail && onSignOut ? (
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/25 px-3.5 py-1.5 text-xs font-semibold hover:bg-white/10"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Sign Out
              </button>
            ) : null}
            <Link
              href="/site/central"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/25 px-3.5 py-1.5 text-xs font-semibold hover:bg-white/10"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              View Sites
            </Link>
          </div>
        </div>

        <nav
          aria-label="Admin sections"
          className="border-t border-white/10 bg-navy-950/50"
        >
          <div className="mx-auto flex max-w-6xl items-center gap-2 overflow-x-auto px-4 py-2 sm:px-6">
            {ADMIN_TABS.map(({ href, label, icon: Icon }) => {
              const active = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "bg-teal-600 text-white"
                      : "text-white/75 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  {label}
                </Link>
              );
            })}
          </div>
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        {children}
      </main>
    </div>
  );
}
