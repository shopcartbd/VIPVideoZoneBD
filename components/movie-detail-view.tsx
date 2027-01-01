"use client";

import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  Download,
  Film,
  HardDrive,
  Languages,
  ExternalLink,
  ShieldCheck,
  Sparkles,
  Tag,
} from "lucide-react";
import { AdSlot } from "@/components/ad-slot";
import { MediaCard } from "@/components/media-card";
import { PosterImage } from "@/components/poster-image";
import { VideoPlayer } from "@/components/video-player";
import { WatchNowButton } from "@/components/watch-now-button";
import type { Advertisement, MovieWithCategory } from "@/lib/types";
import { formatFileSize, isSafeHttpUrl, splitTags } from "@/lib/utils";

interface MovieDetailViewProps {
  movie: MovieWithCategory;
  related: MovieWithCategory[];
  ads: Advertisement[];
}

export function MovieDetailView({ movie, related, ads }: MovieDetailViewProps) {
  const genres = splitTags(movie.genre);
  const fileSize = formatFileSize(movie.file_size);
  const downloadable = isSafeHttpUrl(movie.external_download_url);


  return (
    <div className="pb-8">
      {/* Hero banner */}
      <div className="relative overflow-hidden border-b border-white/10 bg-ink-900">
        {movie.backdrop_url && (
          <PosterImage
            src={movie.backdrop_url}
            alt=""
            seed={0}
            loading="eager"
            className="absolute inset-0 h-full w-full object-cover opacity-30 blur-[2px]"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/80 to-ink-950/50" />

        <div className="container-page relative z-10 py-8 sm:py-12">
          <Link
            href="/"
            className="mb-6 inline-flex items-center gap-2 text-xs font-medium text-neutral-400 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to home
          </Link>

          <div className="flex flex-col gap-6 sm:flex-row sm:gap-8 lg:gap-10">
            {/* Large poster */}
            <div className="mx-auto w-44 shrink-0 sm:mx-0 sm:w-52 lg:w-64">
              <div className="aspect-[2/3] overflow-hidden rounded-card border border-line shadow-2xl shadow-black/60">
                <PosterImage
                  src={movie.poster_url}
                  alt={movie.title}
                  seed={1}
                  loading="eager"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>

            {/* Metadata */}
            <div className="flex-1 animate-slide-up">
              <div className="flex flex-wrap items-center gap-2">
                {movie.category && (
                  <Link
                    href="/#categories"
                    className="rounded-full bg-crimson-600/90 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white"
                  >
                    {movie.category.name}
                  </Link>
                )}
                {movie.featured && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-gold-500/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-neutral-200">
                    <Sparkles className="h-3 w-3" /> Featured
                  </span>
                )}
                {movie.quality && (
                  <span className="chip border-line text-neutral-200">{movie.quality}</span>
                )}
              </div>

              <h1 className="mt-4 text-2xl font-semibold leading-[1.15] tracking-[-0.02em] text-white sm:text-4xl">
                {movie.title}
              </h1>

              {/* Specs */}
              <dl className="mt-5 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:gap-4">
                {movie.release_year && (
                  <div className="flex items-center gap-2 text-sm text-neutral-300">
                    <Calendar className="h-4 w-4 text-neutral-500" />
                    <span>{movie.release_year}</span>
                  </div>
                )}
                {movie.language && (
                  <div className="flex items-center gap-2 text-sm text-neutral-300">
                    <Languages className="h-4 w-4 text-neutral-500" />
                    <span>{movie.language}</span>
                  </div>
                )}
                {movie.quality && (
                  <div className="flex items-center gap-2 text-sm text-neutral-300">
                    <Film className="h-4 w-4 text-neutral-500" />
                    <span>{movie.quality}</span>
                  </div>
                )}
                {fileSize && (
                  <div className="flex items-center gap-2 text-sm text-neutral-300">
                    <HardDrive className="h-4 w-4 text-neutral-500" />
                    <span>{fileSize}</span>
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

              {movie.description && (
                <p className="mt-5 max-w-3xl text-sm leading-relaxed text-neutral-300 sm:text-base">
                  {movie.description}
                </p>
              )}

              {/* Actions */}
              <div className="mt-7 flex flex-wrap items-center gap-3">
                {isSafeHttpUrl(movie.official_watch_url) && (
                  <a
                    href={movie.official_watch_url as string}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary"
                  >
                    <ExternalLink className="h-4 w-4" /> Watch officially
                  </a>
                )}
                <WatchNowButton />
                {downloadable ? (
                  <a href={`/download/movie/${movie.slug}/`} className="btn-gold">
                    <Download className="h-4 w-4" /> Download
                  </a>
                ) : (
                  <button type="button" disabled className="btn-ghost">
                    <Download className="h-4 w-4" /> Download Unavailable
                  </button>
                )}
              </div>

              <p className="mt-4 flex items-center gap-1.5 text-xs text-neutral-500">
                <ShieldCheck className="h-3.5 w-3.5 text-gold-600" />
                Streamed from an authorized external host — no files are stored on this site.
              </p>
            </div>
          </div>
        </div>
      </div>

      <AdSlot advertisements={ads} placement="movie_page" />

      {/* Player */}
      <div className="container-page mt-8 sm:mt-10">
        <section id="player" className="scroll-mt-24">
          <div className="mb-3">
            <h2 className="font-display text-lg font-bold text-white sm:text-xl">
              Watch {movie.title}
            </h2>
          </div>
          <AdSlot advertisements={ads} placement="player_page" />
          <VideoPlayer
            url={movie.external_video_url}
            title={movie.title}
            poster={movie.backdrop_url || movie.poster_url}
          />
        </section>

        {/* Related movies */}
        {related.length > 0 && (
          <section className="mt-14">
            <div className="section-heading">
              <div>
                <h2 className="section-title">
                  You May Also <span className="text-gradient-gold">Like</span>
                </h2>
                <span className="accent-line" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5">
              {related.map((item, index) => (
                <MediaCard
                  key={item.id}
                  href={`/movie/${item.slug}/`}
                  title={item.title}
                  posterUrl={item.poster_url}
                  seed={index + 3}
                  year={item.release_year}
                  quality={item.quality}
                  language={item.language}
                  genre={item.genre}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
