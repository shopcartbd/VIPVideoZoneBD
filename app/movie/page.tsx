"use client";

import { MovieDetailView } from "@/components/movie-detail-view";
import { PageError, PageLoading, PageNotFound } from "@/components/page-states";
import { getActiveAdvertisements } from "@/lib/ads";
import { getMovieBySlug, getRelatedMovies } from "@/lib/data";
import { useAsyncData, usePathParam } from "@/lib/use-async";

export default function MovieDetailPage() {
  const slug = usePathParam("/movie");

  const { data, loading, error } = useAsyncData(async () => {
    if (!slug) return null;
    const movie = await getMovieBySlug(slug);
    if (!movie) return null;
    const [related, ads] = await Promise.all([
      getRelatedMovies(movie),
      getActiveAdvertisements(),
    ]);
    return { movie, related, ads };
  }, slug ?? "pending");

  if (slug === null || loading) return <PageLoading label="Loading movie…" />;
  if (error) return <PageError message={error} />;
  if (!data) return <PageNotFound label="Movie not found" />;

  return <MovieDetailView movie={data.movie} related={data.related} ads={data.ads} />;
}
