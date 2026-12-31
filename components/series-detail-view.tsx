"use client";

import Link from "next/link";
import { ArrowLeft, Calendar, Languages, Play, ShieldCheck, Sparkles, Tag, Tv } from "lucide-react";
import { AdSlot } from "@/components/ad-slot";
import { PosterImage } from "@/components/poster-image";
import { SeriesViewer } from "@/components/series-viewer";
import type { Advertisement, SeriesWithSeasons } from "@/lib/types";
import { splitTags } from "@/lib/utils";

interface SeriesDetailViewProps {
  series: SeriesWithSeasons;
  ads: Advertisement[];
}

export function SeriesDetailView({ series, ads }: SeriesDetailViewProps) {
  const genres = splitTags(series.genre);


  return (
    <div className="pb-8">
      {/* Series hero */}
      <div className="relative overflow-hidden border-b border-white/10 bg-ink-900">
        {series.poster_url && (
          <PosterImage
            src={series.poster_url}
            alt=""
            seed={2}
            loading="eager"
            className="absolute inset-0 h-full w-full object-cover opacity-25 blur-[3px]"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/80 to-ink-950/50" />

        <div className="container-page relative z-10 py-8 sm:py-12">
          <Link
            href="/"
            className="mb-6 inline-flex items-center gap-2 text-xs font-medium text-neutral-400 transition-colors hover:text-gold-300"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to home
          </Link>

          <div className="flex flex-col gap-6 sm:flex-row sm:gap-8 lg:gap-10">
            <div className="mx-auto w-44 shrink-0 sm:mx-0 sm:w-52 lg:w-60">
              <div className="aspect-[2/3] overflow-hidden rounded-xl border border-gold-500/30 shadow-2xl shadow-black/60">
                <PosterImage
                  src={series.poster_url}
                  alt={series.title}
                  seed={1}
                  loading="eager"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>

            <div className="flex-1 animate-slide-up">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-crimson-600/90 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
                  <Tv className="h-3 w-3" /> Series
                </span>
                <span className="chip border-gold-500/40 text-gold-300">
                  {series.seasons.length} {series.seasons.length === 1 ? "Season" : "Seasons"}
                </span>
                <span className="chip">
                  {series.episodeCount} {series.episodeCount === 1 ? "Episode" : "Episodes"}
                </span>
              </div>

              <h1 className="mt-4 font-display text-3xl font-extrabold leading-tight text-white sm:text-4xl lg:text-5xl">
                {series.title}
              </h1>

              <dl className="mt-5 flex flex-wrap gap-4">
                {series.release_year && (
                  <div className="flex items-center gap-2 text-sm text-neutral-300">
                    <Calendar className="h-4 w-4 text-gold-500" />
                    <span>{series.release_year}</span>
                  </div>
                )}
                {series.language && (
                  <div className="flex items-center gap-2 text-sm text-neutral-300">
                    <Languages className="h-4 w-4 text-gold-500" />
                    <span>{series.language}</span>
                  </div>
                )}
              </dl>

              {genres.length > 0 && (
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <Tag className="h-3.5 w-3.5 text-neutral-500" />
                  {genres.map((genre) => (
                    <span key={genre} className="chip capitalize">{genre}</span>
                  ))}
                </div>
              )}

              {series.description && (
                <p className="mt-5 max-w-3xl text-sm leading-relaxed text-neutral-300 sm:text-base">
                  {series.description}
                </p>
              )}

              <a href="#player" className="btn-primary mt-7">
                <Play className="h-4 w-4 fill-current" /> Start Watching
              </a>
            </div>
          </div>
        </div>
      </div>

      <AdSlot advertisements={ads} placement="series_page" />

      {/* Season selector, episode list & player */}
      <div className="container-page mt-8 sm:mt-10">
        <SeriesViewer series={series} advertisements={ads} />
      </div>
    </div>
  );
}
