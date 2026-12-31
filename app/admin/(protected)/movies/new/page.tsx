"use client";

import { MovieForm } from "@/components/admin/movie-form";
import { AdminPageHeader } from "@/components/admin-ui";
import { PageLoading } from "@/components/page-states";
import { getAdminCatalog } from "@/lib/admin-data";
import { useAsyncData } from "@/lib/use-async";

export default function NewMoviePage() {
  const { data, loading } = useAsyncData(() => getAdminCatalog());
  if (loading || !data) return <PageLoading label="Loading categories…" />;

  return (
    <div>
      <AdminPageHeader
        title="Add Movie"
        description="Enter external video and download URLs — no uploads."
      />
      <MovieForm categories={data.categories} />
    </div>
  );
}
