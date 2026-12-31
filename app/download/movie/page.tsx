"use client";

import { DownloadGate } from "@/components/download-gate";
import { PageError, PageLoading, PageNotFound } from "@/components/page-states";
import { getActiveAdvertisements } from "@/lib/ads";
import { getMovieBySlug } from "@/lib/data";
import { getPublicDownloadSettings } from "@/lib/download-settings";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { useAsyncData, usePathParam } from "@/lib/use-async";

export default function MovieDownloadPage() {
  const slug = usePathParam("/download/movie");

  const { data, loading, error } = useAsyncData(async () => {
    if (!slug) return null;
    const [movie, advertisements, settings] = await Promise.all([
      getMovieBySlug(slug),
      getActiveAdvertisements(),
      getPublicDownloadSettings(),
    ]);
    if (!movie) return null;
    return { movie, advertisements, settings };
  }, slug ?? "pending");

  if (slug === null || loading) return <PageLoading label="Preparing download page…" />;
  if (error) return <PageError message={error} />;
  if (!data) return <PageNotFound label="Movie not found" />;

  const { movie, advertisements, settings } = data;

  return (
    <DownloadGate
      kind="Movie"
      title={movie.title}
      subtitle={[movie.release_year, movie.language, movie.quality].filter(Boolean).join(" · ")}
      poster={movie.poster_url}
      meta={[
        { label: "quality", value: movie.quality ?? "HD" },
        { label: "size", value: movie.file_size ?? "Unknown size" },
        { label: "genre", value: movie.genre ?? "—" },
      ]}
      downloadUrl={movie.external_download_url}
      downloadsEnabled={settings.adEnabled}
      countdown={settings.countdown}
      advertisements={advertisements}
      demoPlaceholder={!isSupabaseConfigured()}
      backHref={`/movie/${movie.slug}/`}
      backLabel={movie.title}
    />
  );
}
