"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Crown,
  DownloadCloud,
  Film,
  LayoutDashboard,
  LogOut,
  Menu,
  Megaphone,
  Settings,
  Tag,
  Tv,
  X,
} from "lucide-react";
import { adminSignOutAction } from "@/lib/admin-actions";

const navItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/tmdb", label: "TMDB Import", icon: DownloadCloud },
  { href: "/admin/movies", label: "Movies", icon: Film },
  { href: "/admin/series", label: "Series & Episodes", icon: Tv },
  { href: "/admin/categories", label: "Categories", icon: Tag },
  { href: "/admin/advertisements", label: "Advertisements", icon: Megaphone },
  { href: "/admin/settings", label: "Download Settings", icon: Settings },
];

export function AdminShell({
  email,
  children,
}: {
  email: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-ink-950">
      {/* Top bar */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-ink-900/95 backdrop-blur-xl">
        <div className="container-page flex h-16 items-center gap-4">
          <Link href="/admin" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-crimson-500 shadow-glow">
              <Crown className="h-5 w-5 text-white" />
            </span>
            <span className="font-display text-base font-semibold text-white">
              VIPVideoZone<span className="text-crimson-400">BD</span> <span className="text-neutral-500">Admin</span>
            </span>
          </Link>

          <div className="ml-auto hidden items-center gap-4 sm:flex">
            <Link
              href="/"
              target="_blank"
              className="text-xs font-medium text-neutral-400 transition-colors hover:text-white"
            >
              View Site ↗
            </Link>
            <span className="max-w-[180px] truncate rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-neutral-300">
              {email}
            </span>
            <form action={adminSignOutAction}>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg border border-crimson-500/30 bg-crimson-600/15 px-3 py-1.5 text-xs font-semibold text-crimson-300 transition-colors hover:bg-crimson-600/30"
              >
                <LogOut className="h-3.5 w-3.5" /> Sign Out
              </button>
            </form>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Toggle admin menu"
            className="ml-auto flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-neutral-200 sm:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      <div className="container-page flex gap-8 py-6 lg:py-8">
        {/* Sidebar */}
        <aside
          className={`${
            menuOpen ? "block" : "hidden"
          } w-full shrink-0 lg:block lg:w-60`}
        >
          <nav className="space-y-1 rounded-card border border-line bg-ink-900 p-3 lg:sticky lg:top-24" aria-label="Admin navigation">
            {navItems.map(({ href, label, icon: Icon, exact }) => {
              const current = pathname.replace(/\/+$/, "");
              const base = href.replace(/\/+$/, "");
              const active = exact
                ? current === base
                : current === base || current.startsWith(`${base}/`);
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setMenuOpen(false)}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${
                    active
                      ? "bg-white/[0.08] text-white shadow-[inset_2px_0_0_#E11D38]"
                      : "text-neutral-400 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {label}
                </Link>
              );
            })}
          </nav>

          <form action={adminSignOutAction} className="mt-4 sm:hidden">
            <button type="submit" className="btn-ghost w-full text-xs">
              <LogOut className="h-4 w-4" /> Sign Out ({email})
            </button>
          </form>
        </aside>

        {/* Content */}
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
