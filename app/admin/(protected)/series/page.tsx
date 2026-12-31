"use client";

import Link from "next/link";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { getAdminCatalog } from "@/lib/admin-data";
import { PageLoading } from "@/components/page-states";
import { useAsyncData } from "@/lib/use-async";
import { deleteSeriesAction } from "@/lib/admin-actions";
import { AdminCard, AdminNotice, AdminPageHeader, EmptyState, StatusBadge } from "@/components/admin-ui";

export default function AdminSeriesPage() {
  return (
    <Suspense fallback={<PageLoading label="Loading admin data…" />}>
      <AdminSeriesPageView />
    </Suspense>
  );
}

function AdminSeriesPageView() {
  const searchParams = useSearchParams();
  const params = Object.fromEntries(searchParams.entries());
  const { data, loading } = useAsyncData(() => getAdminCatalog());
  if (loading || !data) return <PageLoading label="Loading admin data…" />;
  const { series } = data;
  
  return (
    <div>
      <AdminPageHeader
        title="Series & Episodes"
        description={`${series.length} series in your catalog`}
        action={
          <Link href="/admin/series/new" className="btn-primary text-xs">
            <Plus className="h-4 w-4" /> Add Series
          </Link>
        }
      />
      <AdminNotice searchParams={params} />

      {series.length === 0 ? (
        <EmptyState message="No series yet." href="/admin/series/new" linkLabel="Add your first series" />
      ) : (
        <AdminCard className="overflow-x-auto p-0">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-white/10 bg-white/[0.03] text-[11px] uppercase tracking-wider text-neutral-400">
              <tr>
                <th className="px-4 py-3">Series</th>
                <th className="px-4 py-3">Seasons</th>
                <th className="px-4 py-3">Episodes</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {series.map((item) => (
                <tr key={item.id} className="hover:bg-white/[0.02]">
                  <td className="px-4 py-3">
                    <div className="font-semibold text-white">{item.title}</div>
                    <div className="text-[11px] text-neutral-500">/{item.slug}</div>
                  </td>
                  <td className="px-4 py-3 text-neutral-300">{item.seasons.filter((s) => s.season_number > 0).length}</td>
                  <td className="px-4 py-3 text-neutral-300">{item.episodeCount}</td>
                  <td className="px-4 py-3"><StatusBadge status={item.status} /></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/admin/series/edit?slug=${item.slug}`}
                        className="rounded-lg border border-white/10 bg-white/5 p-2 text-neutral-300 hover:border-gold-500/50 hover:text-gold-300"
                        aria-label={`Edit ${item.title}`}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Link>
                      <form action={deleteSeriesAction}>
                        <input type="hidden" name="id" value={item.id} />
                        <button
                          type="submit"
                          onClick={(e) => {
                            if (!confirm(`Delete "${item.title}" and all its seasons/episodes?`)) e.preventDefault();
                          }}
                          className="rounded-lg border border-crimson-500/25 bg-crimson-600/10 p-2 text-crimson-300 hover:bg-crimson-600/30"
                          aria-label={`Delete ${item.title}`}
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
