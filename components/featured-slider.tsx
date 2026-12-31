"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Play } from "lucide-react";
import type { MovieWithCategory } from "@/lib/types";
import { PosterImage } from "./poster-image";
import { splitTags } from "@/lib/utils";

interface FeaturedSliderProps {
  movies: MovieWithCategory[];
}

/**
 * Hero. One title at a time, artwork edge to edge, text bottom-left.
 * Autoplay stops on hover/focus and after the visitor interacts with the
 * controls, and is disabled entirely with `prefers-reduced-motion`.
 */
export function FeaturedSlider({ movies }: FeaturedSliderProps) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStart = useRef<number | null>(null);
  const count = movies.length;

  useEffect(() => {
    if (count <= 1 || paused) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    const timer = window.setInterval(() => setActive((index) => (index + 1) % count), 8000);
    return () => window.clearInterval(timer);
  }, [count, paused]);

  useEffect(() => {
    if (active > count - 1) setActive(0);
  }, [active, count]);

  if (!count) return null;
  const current = movies[active % count];
  const genres = current.genre ? splitTags(current.genre).slice(0, 2).join(" · ") : null;

  const go = (direction: number) => {
    setPaused(true);
    setActive((index) => (index + direction + count) % count);
  };

  return (
    <section
      aria-label="Featured titles"
      aria-roledescription="carousel"
      className="relative isolate overflow-hidden rounded-card border border-line bg-ink-900"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onTouchStart={(event) => {
        touchStart.current = event.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(event) => {
        const start = touchStart.current;
        const end = event.changedTouches[0]?.clientX;
        touchStart.current = null;
        if (start === null || end === undefined) return;
        if (Math.abs(end - start) > 45) go(end < start ? 1 : -1);
      }}
    >
      <div className="relative aspect-[4/5] w-full sm:aspect-[16/9] sm:max-h-[520px]">
        <PosterImage
          key={current.id}
          src={current.backdrop_url || current.poster_url}
          alt={current.title}
          seed={active}
          loading="eager"
          className="animate-fade-in-slow h-full w-full object-cover object-center"
        />
        {/* Legibility scrim — vertical on mobile, left-weighted on desktop. */}
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/55 to-ink-950/5" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink-950/85 via-ink-950/25 to-transparent" />

        <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8 lg:p-10">
          <div key={current.slug} className="animate-slide-up max-w-xl">
            <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
              <span className="rounded bg-crimson-500 px-1.5 py-[2px] text-[10px] font-bold uppercase tracking-[0.1em] text-white">
                Featured
              </span>
              {current.quality && (
                <span className="rounded border border-line bg-black/40 px-1.5 py-[2px] text-[10px] font-semibold uppercase tracking-[0.08em] text-neutral-200 backdrop-blur-sm">
                  {current.quality}
                </span>
              )}
              {current.category && (
                <span className="text-[11px] font-medium text-neutral-300">{current.category.name}</span>
              )}
            </div>

            <h1 className="text-[26px] font-semibold leading-[1.1] tracking-[-0.02em] text-white sm:text-4xl lg:text-[42px]">
              {current.title}
            </h1>

            <p className="mt-2 flex flex-wrap items-center gap-x-2 text-[12px] text-neutral-400 sm:text-[13px]">
              {current.release_year && <span className="tabular-nums">{current.release_year}</span>}
              {current.language && (
                <>
                  <span aria-hidden className="text-neutral-700">·</span>
                  <span>{current.language}</span>
                </>
              )}
              {current.file_size && (
                <>
                  <span aria-hidden className="text-neutral-700">·</span>
                  <span>{current.file_size}</span>
                </>
              )}
              {genres && (
                <>
                  <span aria-hidden className="text-neutral-700">·</span>
                  <span>{genres}</span>
                </>
              )}
            </p>

            {current.description && (
              <p className="mt-2.5 line-clamp-2 max-w-lg text-[13px] leading-relaxed text-neutral-400 sm:line-clamp-3 sm:text-sm">
                {current.description}
              </p>
            )}

            <div className="mt-4 flex items-center gap-2.5 sm:mt-5">
              <a href={`/movie/${current.slug}/#player`} className="btn-primary">
                <Play className="h-3.5 w-3.5 fill-current" /> Watch now
              </a>
              <a href={`/movie/${current.slug}/`} className="btn-ghost">
                Details
              </a>
            </div>
          </div>
        </div>

        {/* Arrows: desktop only, visible on hover/focus. */}
        {count > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous featured title"
              className="absolute left-3 top-1/2 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-black/45 text-white opacity-0 backdrop-blur transition-opacity duration-200 hover:bg-black/70 focus-visible:opacity-100 sm:flex sm:opacity-70 sm:hover:opacity-100"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next featured title"
              className="absolute right-3 top-1/2 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-black/45 text-white opacity-0 backdrop-blur transition-opacity duration-200 hover:bg-black/70 focus-visible:opacity-100 sm:flex sm:opacity-70 sm:hover:opacity-100"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}

        {/* Pagination */}
        {count > 1 && (
          <div className="absolute bottom-4 right-4 hidden items-center gap-1.5 sm:flex">
            {movies.map((movie, index) => (
              <button
                key={movie.id}
                type="button"
                onClick={() => {
                  setPaused(true);
                  setActive(index);
                }}
                aria-label={`Show ${movie.title}`}
                aria-current={index === active % count ? "true" : undefined}
                className={`h-1 rounded-full transition-all duration-300 ${
                  index === active % count ? "w-6 bg-white" : "w-2.5 bg-white/35 hover:bg-white/60"
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
