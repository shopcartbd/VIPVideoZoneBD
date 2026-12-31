"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { SeriesForm } from "@/components/admin/series-form";
import { AdminPageHeader } from "@/components/admin-ui";
import { PageLoading, PageNotFound } from "@/components/page-states";
import { getAdminCatalog } from "@/lib/admin-data";
import { useAsyncData } from "@/lib/use-async";

export default function EditSeriesPage() {
  return (
    <Suspense fallback={<PageLoading label="Loading series…" />}>
      <EditSeriesView />
    </Suspense>
  );
}

function EditSeriesView() {
  const searchParams = useSearchParams();
  const slug = searchParams.get("slug") ?? "";

  const { data, loading } = useAsyncData(() => getAdminCatalog(), slug);
  if (loading || !data) return <PageLoading label="Loading series…" />;

  const series = data.series.find((item) => item.slug === slug);
  if (!series) return <PageNotFound label="Series not found" />;

  return (
    <div>
      <AdminPageHeader
        title={`Edit: ${series.title}`}
        description="Manage seasons, episodes and external URLs."
      />
      <SeriesForm series={series} />
    </div>
  );
}
