"use client";

import { DownloadGate } from "@/components/download-gate";
import { PageError, PageLoading, PageNotFound } from "@/components/page-states";
import { getActiveAdvertisements } from "@/lib/ads";
import { getPublishedEpisodeById } from "@/lib/data";
import { getPublicDownloadSettings } from "@/lib/download-settings";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { useAsyncData, usePathParam } from "@/lib/use-async";

export default function EpisodeDownloadPage() {
  const episodeId = usePathParam("/download/episode");

  const { data, loading, error } = useAsyncData(async () => {
    if (!episodeId) return null;
    const [found, advertisements, settings] = await Promise.all([
      getPublishedEpisodeById(episodeId),
      getActiveAdvertisements(),
      getPublicDownloadSettings(),
    ]);
    if (!found) return null;
    return { ...found, advertisements, settings };
  }, episodeId ?? "pending");

  if (episodeId === null || loading) return <PageLoading label="Preparing download page…" />;
  if (error) return <PageError message={error} />;
  if (!data) return <PageNotFound label="Episode not found" />;

  const { episode, seriesTitle, seriesSlug, seriesPoster, advertisements, settings } = data;

  return (
    <DownloadGate
      kind="Episode"
      title={episode.title}
      subtitle={seriesTitle}
      poster={episode.thumbnail_url ?? seriesPoster}
      meta={[
        { label: "series", value: seriesTitle },
        { label: "duration", value: episode.duration ?? "—" },
      ]}
      downloadUrl={episode.external_download_url}
      downloadsEnabled={settings.adEnabled}
      countdown={settings.countdown}
      advertisements={advertisements}
      demoPlaceholder={!isSupabaseConfigured()}
      backHref={`/series/${seriesSlug}/?ep=${episode.episode_number}`}
      backLabel={seriesTitle}
    />
  );
}
