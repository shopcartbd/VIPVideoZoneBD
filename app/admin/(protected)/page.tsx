"use client";

import Link from "next/link";
import {
  Film,
  Megaphone,
  Plus,
  Tag,
  Tv,
  Download,
  Clapperboard,
} from "lucide-react";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { getAdminCatalog } from "@/lib/admin-data";
import { PageLoading } from "@/components/page-states";
import { useAsyncData } from "@/lib/use-async";
import { AdminCard, AdminPageHeader, StatusBadge } from "@/components/admin-ui";

const cards = [
  { key: "movies", label: "Total Movies", href: "/admin/movies", icon: Film, color: "text-crimson-400" },
  { key: "series", label: "Total Series", href: "/admin/series", icon: Tv, color: "text-gold-400" },
  { key: "episodes", label: "Episodes", href: "/admin/series", icon: Clapperboard, color: "text-sky-400" },
  { key: "categories", label: "Categories", href: "/admin/categories", icon: Tag, color: "text-purple-400" },
  { key: "downloads", label: "Titles With Links", href: "/admin/movies", icon: Download, color: "text-emerald-400" },
  { key: "activeAds", label: "Active Ads", href: "/admin/advertisements", icon: Megaphone, color: "text-amber-400" },
] as const;

export default function AdminDashboardPage() {
  const { data, loading } = useAsyncData(() => getAdminCatalog());
  if (loading || !data) return <PageLoading label="Loading admin data…" />;
  const { stats, movies, series } = data;

  return (
    <div>
      <AdminPageHeader
        title="Dashboard"
        description="Overview of your catalog and site. Import from TMDB, add official links, publish."
        action={
          <div className="flex flex-wrap gap-2">
            <Link href="/admin/movies/new" className="btn-primary text-xs">
              <Plus className="h-4 w-4" /> Add Movie
            </Link>
            <Link href="/admin/series/new" className="btn-ghost text-xs">
              <Plus className="h-4 w-4" /> Add Series
            </Link>
            <Link href="/admin/tmdb" className="btn-ghost text-xs">
              <Download className="h-4 w-4" /> TMDB Import
            </Link>
          </div>
        }
      />

      {(movies.some((m) => m.status === "draft") || series.some((s) => s.status === "draft")) && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-card border border-gold-500/25 bg-gold-500/[0.06] px-4 py-3">
          <p className="text-[13px] text-neutral-300">
            <span className="font-semibold text-white">
              {movies.filter((m) => m.status === "draft").length + series.filter((s) => s.status === "draft").length} draft
              {movies.filter((m) => m.status === "draft").length + series.filter((s) => s.status === "draft").length === 1 ? "" : "s"}
            </span>{" "}
            waiting — add an official/legal watch link and publish when ready.
          </p>
          <Link href="/admin/tmdb" className="btn-ghost text-xs">Open TMDB Import</Link>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
        {cards.map(({ key, label, href, icon: Icon, color }) => (
          <Link key={key} href={href} className="group">
            <AdminCard className="transition-all duration-200 group-hover:-translate-y-0.5 group-hover:border-line">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                  {label}
                </span>
                <Icon className={`h-5 w-5 ${color}`} />
              </div>
              <p className="mt-3 font-display text-3xl font-semibold text-white sm:text-4xl">
                {stats[key]}
              </p>
            </AdminCard>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <AdminCard>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-white">Recent Movies</h2>
            <Link href="/admin/movies" className="text-xs font-semibold text-gold-400 hover:text-white">
              Manage all →
            </Link>
          </div>
          {movies.length ? (
            <ul className="divide-y divide-white/10">
              {movies.slice(0, 5).map((movie) => (
                <li key={movie.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <Link
                    href={`/admin/movies/${movie.id}/edit`}
                    className="truncate font-medium text-neutral-200 hover:text-white"
                  >
                    {movie.title}
                  </Link>
                  <span className="flex shrink-0 items-center gap-2">
                    <StatusBadge status={movie.status} />
                    <span className="text-xs tabular-nums text-neutral-500">
                      {movie.release_year ?? "—"}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-neutral-500">No movies yet. Import one from TMDB or add your first movie to get started.</p>
          )}
        </AdminCard>

        <AdminCard>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-white">Recent Series</h2>
            <Link href="/admin/series" className="text-xs font-semibold text-gold-400 hover:text-white">
              Manage all →
            </Link>
          </div>
          {series.length ? (
            <ul className="divide-y divide-white/10">
              {series.slice(0, 5).map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <Link
                    href={`/admin/series/${item.slug}/edit`}
                    className="truncate font-medium text-neutral-200 hover:text-white"
                  >
                    {item.title}
                  </Link>
                  <span className="flex shrink-0 items-center gap-2">
                    <StatusBadge status={item.status} />
                    <span className="text-xs tabular-nums text-neutral-500">
                      {item.episodeCount} eps
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-neutral-500">No series yet. Add a series with seasons and episodes.</p>
          )}
        </AdminCard>
      </div>
    </div>
  );
}
