"use client";

import Link from "next/link";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { getAdminCatalog } from "@/lib/admin-data";
import { PageLoading } from "@/components/page-states";
import { useAsyncData } from "@/lib/use-async";
import { deleteMovieAction } from "@/lib/admin-actions";
import { AdminCard, AdminNotice, AdminPageHeader, EmptyState, StatusBadge } from "@/components/admin-ui";

export default function AdminMoviesPage() {
  return (
    <Suspense fallback={<PageLoading label="Loading admin data…" />}>
      <AdminMoviesPageView />
    </Suspense>
  );
}

function AdminMoviesPageView() {
  const searchParams = useSearchParams();
  const params = Object.fromEntries(searchParams.entries());
  const { data, loading } = useAsyncData(() => getAdminCatalog());
  if (loading || !data) return <PageLoading label="Loading admin data…" />;
  const { movies } = data;
  
  return (
    <div>
      <AdminPageHeader
        title="Movies"
        description={`${movies.length} total movie${movies.length === 1 ? "" : "s"}`}
        action={
          <Link href="/admin/movies/new" className="btn-primary text-xs">
            <Plus className="h-4 w-4" /> Add Movie
          </Link>
        }
      />
      <AdminNotice searchParams={params} />

      {movies.length === 0 ? (
        <EmptyState message="No movies yet." href="/admin/movies/new" linkLabel="Add your first movie" />
      ) : (
        <AdminCard className="overflow-x-auto p-0">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-white/10 bg-white/[0.03] text-[11px] uppercase tracking-wider text-neutral-400">
              <tr>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Year / Quality</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {movies.map((movie) => (
                <tr key={movie.id} className="hover:bg-white/[0.02]">
                  <td className="px-4 py-3">
                    <div className="font-semibold text-white">{movie.title}</div>
                    <div className="mt-0.5 flex gap-1.5 text-[11px] text-neutral-500">
                      <span>/{movie.slug}</span>
                      {movie.featured && <span className="text-gold-400">• Featured</span>}
                      {movie.external_video_url && <span className="text-emerald-400">• Video</span>}
                      {movie.external_download_url && <span className="text-sky-400">• Download</span>}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-neutral-300">{movie.category?.name ?? "—"}</td>
                  <td className="px-4 py-3 text-neutral-300">
                    {movie.release_year ?? "—"} {movie.quality ? `· ${movie.quality}` : ""}
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={movie.status} /></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/admin/movies/edit?id=${movie.id}`}
                        className="rounded-lg border border-white/10 bg-white/5 p-2 text-neutral-300 transition-colors hover:border-gold-500/50 hover:text-gold-300"
                        aria-label={`Edit ${movie.title}`}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Link>
                      <form action={deleteMovieAction}>
                        <input type="hidden" name="id" value={movie.id} />
                        <button
                          type="submit"
                          onClick={(e) => {
                            if (!confirm(`Delete "${movie.title}"? This cannot be undone.`)) e.preventDefault();
                          }}
                          className="rounded-lg border border-crimson-500/25 bg-crimson-600/10 p-2 text-crimson-300 transition-colors hover:bg-crimson-600/30"
                          aria-label={`Delete ${movie.title}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </AdminCard>
      )}
    </div>
  );
}
