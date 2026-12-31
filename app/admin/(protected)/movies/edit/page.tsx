"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { MovieForm } from "@/components/admin/movie-form";
import { AdminPageHeader } from "@/components/admin-ui";
import { PageLoading, PageNotFound } from "@/components/page-states";
import { getAdminCatalog } from "@/lib/admin-data";
import { useAsyncData } from "@/lib/use-async";

export default function EditMoviePage() {
  return (
    <Suspense fallback={<PageLoading label="Loading movie…" />}>
      <EditMovieView />
    </Suspense>
  );
}

function EditMovieView() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id") ?? "";

  const { data, loading } = useAsyncData(() => getAdminCatalog(), id);
  if (loading || !data) return <PageLoading label="Loading movie…" />;

  const movie = data.movies.find((item) => item.id === id);
  if (!movie) return <PageNotFound label="Movie not found" />;

  return (
    <div>
      <AdminPageHeader
        title={`Edit: ${movie.title}`}
        description="Update details or external links, then save."
      />
      <MovieForm movie={movie} categories={data.categories} />
    </div>
  );
}
