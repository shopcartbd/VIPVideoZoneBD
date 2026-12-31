"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  ExternalLink,
  Play,
  Tv,
} from "lucide-react";
import type { Advertisement, Episode, SeriesWithSeasons } from "@/lib/types";
import { isSafeHttpUrl } from "@/lib/utils";
import { AdSlot } from "./ad-slot";
import { PosterImage } from "./poster-image";
import { VideoPlayer } from "./video-player";

interface SeriesViewerProps {
  series: SeriesWithSeasons;
  advertisements: Advertisement[];
}

interface FlatEpisode {
  episode: Episode;
  seasonNumber: number;
  seasonId: string;
}

export function SeriesViewer({ series, advertisements }: SeriesViewerProps) {
  const flatEpisodes = useMemo<FlatEpisode[]>(
    () =>
      series.seasons.flatMap((season) =>
        season.episodes.map((episode) => ({
          episode,
          seasonNumber: season.season_number,
          seasonId: season.id,
        }))
      ),
    [series.seasons]
  );

  const [selectedSeasonId, setSelectedSeasonId] = useState<string>(
    series.seasons.find((s) => s.episodes.length > 0)?.id ?? series.seasons[0]?.id ?? ""
  );
  const [activeEpisodeId, setActiveEpisodeId] = useState<string>(
    flatEpisodes[0]?.episode.id ?? ""
  );

  // Deep-link support: /series/slug?ep=3
  useEffect(() => {
    const epParam = new URLSearchParams(window.location.search).get("ep");
    if (!epParam) return;
    const match = flatEpisodes.find((item) => String(item.episode.episode_number) === epParam);
    if (match) {
      setSelectedSeasonId(match.seasonId);
      setActiveEpisodeId(match.episode.id);
    }
  }, [flatEpisodes]);

  const activeIndex = Math.max(
    0,
    flatEpisodes.findIndex((item) => item.episode.id === activeEpisodeId)
  );
  const active = flatEpisodes[activeIndex] ?? null;
  const previous = activeIndex > 0 ? flatEpisodes[activeIndex - 1] : null;
  const next = activeIndex < flatEpisodes.length - 1 ? flatEpisodes[activeIndex + 1] : null;

  const selectedSeason =
    series.seasons.find((s) => s.id === selectedSeasonId) ?? series.seasons[0];
  const seasonEpisodes = selectedSeason?.episodes ?? [];

  function selectEpisode(item: FlatEpisode, play = true) {
    setSelectedSeasonId(item.seasonId);
    setActiveEpisodeId(item.episode.id);
    const url = new URL(window.location.href);
    url.searchParams.set("ep", String(item.episode.episode_number));
    window.history.replaceState(null, "", url.pathname + url.search + url.hash);
    if (play) {
      window.setTimeout(() => {
        document.getElementById("player")?.scrollIntoView({ behavior: "smooth", block: "center" });
        window.dispatchEvent(new Event("vip:play"));
      }, 120);
    }
  }

  if (!flatEpisodes.length) {
    return (
      <div className="rounded-xl border border-dashed border-white/15 bg-white/5 py-16 text-center">
        <Tv className="mx-auto h-10 w-10 text-neutral-600" />
        <p className="mt-3 text-sm font-medium text-neutral-300">
          No published episodes yet. Check back soon!
        </p>
      </div>
    );
  }

  const downloadUrl = active?.episode.external_download_url;
  const canDownload = isSafeHttpUrl(downloadUrl);

  return (
    <div className="space-y-8">
      {/* Episode player */}
      <section id="player" className="scroll-mt-24">
        {active && (
          <>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-gold-400">
                  {active.seasonNumber > 0
                    ? `Season ${active.seasonNumber} • Episode ${active.episode.episode_number}`
                    : `Episode ${active.episode.episode_number}`}
                </p>
                <h2 className="font-display text-lg font-bold text-white sm:text-xl">
                  {active.episode.title}
                </h2>
              </div>
              {canDownload && (
                <a
                  href={`/download/episode/${active.episode.id}/`}
                  className="btn-gold text-xs"
                >
                  <Download className="h-3.5 w-3.5" /> Download Episode
                </a>
              )}
            </div>

            <AdSlot advertisements={advertisements} placement="player_page" />
            <VideoPlayer
              url={active.episode.external_video_url}
              title={`${series.title} — ${active.episode.title}`}
              poster={active.episode.thumbnail_url || series.poster_url}
              seed={active.episode.episode_number}
            />

            {active.episode.description && (
              <p className="mt-3 text-sm leading-relaxed text-neutral-400">
                {active.episode.description}
              </p>
            )}

            {/* Previous / Next navigation */}
            <div className="mt-4 grid grid-cols-2 gap-3">
              {previous ? (
                <button
                  type="button"
                  onClick={() => selectEpisode(previous)}
                  className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-3 text-left transition-all hover:border-gold-500/50 hover:bg-white/10"
                >
                  <ChevronLeft className="h-5 w-5 shrink-0 text-gold-400" />
                  <span className="min-w-0">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                      Previous Episode
                    </span>
                    <span className="block truncate text-sm font-semibold text-white">
                      S{previous.seasonNumber} E{previous.episode.episode_number} · {previous.episode.title}
                    </span>
                  </span>
                </button>
              ) : (
                <div className="rounded-xl border border-white/5 bg-white/[0.02] p-3 text-xs text-neutral-600">
                  First episode
                </div>
              )}

              {next ? (
                <button
                  type="button"
                  onClick={() => selectEpisode(next)}
                  className="flex items-center justify-end gap-3 rounded-xl border border-white/10 bg-white/5 p-3 text-right transition-all hover:border-gold-500/50 hover:bg-white/10"
                >
                  <span className="min-w-0">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                      Next Episode
                    </span>
                    <span className="block truncate text-sm font-semibold text-white">
                      S{next.seasonNumber} E{next.episode.episode_number} · {next.episode.title}
                    </span>
                  </span>
                  <ChevronRight className="h-5 w-5 shrink-0 text-gold-400" />
                </button>
              ) : (
                <div className="rounded-xl border border-white/5 bg-white/[0.02] p-3 text-right text-xs text-neutral-600">
                  Latest episode
                </div>
              )}
            </div>
          </>
        )}
      </section>

      {/* Season selector & episode list */}
      <section>
        <div className="section-heading flex-wrap">
          <div>
            <h2 className="section-title">
              Episodes <span className="text-gradient-gold">({flatEpisodes.length})</span>
            </h2>
            <span className="accent-line" />
          </div>

          {series.seasons.length > 0 && (
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Select season">
              {series.seasons.map((season) => (
                <button
                  key={season.id}
                  type="button"
                  role="tab"
                  aria-selected={selectedSeason?.id === season.id}
                  onClick={() => setSelectedSeasonId(season.id)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-bold uppercase tracking-wider transition-all sm:text-sm ${
                    selectedSeason?.id === season.id
                      ? "bg-gradient-to-r from-crimson-600 to-crimson-500 text-white shadow-glow"
                      : "border border-white/10 bg-white/5 text-neutral-300 hover:border-gold-500/40 hover:text-gold-300"
                  }`}
                >
                  {season.season_number > 0
                    ? season.title || `Season ${season.season_number}`
                    : season.title || "Episodes"}
                </button>
              ))}
            </div>
          )}
        </div>

        {seasonEpisodes.length > 0 ? (
          <div className="space-y-3">
            {seasonEpisodes.map((episode, index) => {
              const isActive = episode.id === active?.episode.id;
              return (
                <button
                  key={episode.id}
                  type="button"
                  onClick={() =>
                    selectEpisode({
                      episode,
                      seasonNumber: selectedSeason?.season_number ?? 0,
                      seasonId: selectedSeason?.id ?? "",
                    })
                  }
                  className={`group flex w-full items-center gap-3 rounded-xl border p-2.5 text-left transition-all duration-200 sm:gap-4 sm:p-3 ${
                    isActive
                      ? "border-gold-500/60 bg-gradient-to-r from-crimson-700/25 to-gold-600/10 shadow-gold"
                      : "border-white/10 bg-white/[0.03] hover:border-gold-500/40 hover:bg-white/[0.07]"
                  }`}
                >
                  {/* Thumbnail */}
                  <div className="relative aspect-video w-28 shrink-0 overflow-hidden rounded-lg bg-ink-850 sm:w-40">
                    <PosterImage
                      src={episode.thumbnail_url}
                      alt={episode.title}
                      seed={index + 1}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/30 transition-colors group-hover:bg-black/50">
                      <span
                        className={`flex h-9 w-9 items-center justify-center rounded-full transition-transform group-hover:scale-110 ${
                          isActive ? "bg-gold-500 text-ink-950" : "bg-crimson-600 text-white"
                        }`}
                      >
                        <Play className="ml-0.5 h-4 w-4 fill-current" />
                      </span>
                    </div>
                  </div>

                  {/* Info */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-gold-400">
                        EP {episode.episode_number}
                      </span>
                      {isActive && (
                        <span className="rounded bg-gold-500/20 px-1.5 py-0.5 text-[10px] font-bold uppercase text-gold-300">
                          Now Playing
                        </span>
                      )}
                    </div>
                    <h3 className="mt-0.5 truncate font-display text-sm font-bold text-white sm:text-base">
                      {episode.title}
                    </h3>
                    {episode.description && (
                      <p className="mt-1 line-clamp-2 text-xs text-neutral-400">
                        {episode.description}
                      </p>
                    )}
                    <div className="mt-1.5 flex items-center gap-3 text-[11px] text-neutral-500">
                      {episode.duration && (
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" /> {episode.duration}
                        </span>
                      )}
                      {isSafeHttpUrl(episode.external_download_url) && (
                        <span className="inline-flex items-center gap-1 text-gold-400/80">
                          <ExternalLink className="h-3 w-3" /> Download available
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <p className="rounded-xl border border-dashed border-white/15 bg-white/5 py-10 text-center text-sm text-neutral-400">
            No episodes in this season yet.
          </p>
        )}
      </section>
    </div>
  );
}
