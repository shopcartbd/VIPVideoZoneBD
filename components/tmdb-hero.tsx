"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Clapperboard, Info, Star } from "lucide-react";
import {
  tmdbBackdropUrl,
  tmdbLanguageName,
  type TmdbTitle,
} from "@/lib/tmdb-shared";

/**
 * Homepage hero for TMDB trending titles: full-bleed backdrop, rating /
 * year / genre meta, overview, and Details + Trailer actions. The trailer
 * lives on the detail page (TMDB list endpoints carry no video data), so
 * the Trailer button deep-links to that section.
 */
export function TmdbHero({ titles }: { titles: TmdbTitle[] }) {
  const slides = titles.filter((title) => title.backdropPath).slice(0, 5);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStart = useRef<number | null>(null);
  const count = slides.length;

  useEffect(() => {
    if (count <= 1 || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(
      () => setActive((index) => (index + 1) % count),
      8000
    );
    return () => window.clearInterval(timer);
  }, [count, paused]);

  useEffect(() => {
    if (active > count - 1) setActive(0);
  }, [active, count]);

  if (!count) return null;
  const current = slides[active % count];
  const backdrop = tmdbBackdropUrl(current.backdropPath);
  const detailHref = `/title/${current.mediaType}/${current.id}/`;

  const go = (direction: number) => {
    setPaused(true);
    setActive((index) => (index + direction + count) % count);
  };

  return (
    <section
      aria-label="Trending now"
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
      <div className="relative aspect-[4/5] w-full sm:aspect-[16/9] sm:max-h-[540px]">
        {backdrop && (
          <Image
            key={current.id}
            src={backdrop}
            alt={current.title}
            fill
            priority={active === 0}
            sizes="(max-width: 1220px) 100vw, 1220px"
            className="animate-fade-in-slow object-cover object-center"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/55 to-ink-950/5" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink-950/85 via-ink-950/25 to-transparent" />

        <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8 lg:p-10">
          <div key={current.id} className="animate-slide-up max-w-xl">
            <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
              <span className="rounded bg-crimson-500 px-1.5 py-[2px] text-[10px] font-bold uppercase tracking-[0.1em] text-white">
                Trending
              </span>
              <span className="rounded border border-line bg-black/40 px-1.5 py-[2px] text-[10px] font-semibold uppercase tracking-[0.08em] text-neutral-200 backdrop-blur-sm">
                {current.mediaType === "tv" ? "Series" : "Movie"}
              </span>
              {current.rating && (
                <span className="flex items-center gap-1 rounded border border-line bg-black/40 px-1.5 py-[2px] text-[10px] font-semibold tabular-nums text-amber-300 backdrop-blur-sm">
                  <Star className="h-2.5 w-2.5 fill-current" />
                  {current.rating.toFixed(1)}
                </span>
              )}
            </div>

            <h1 className="text-balance text-[26px] font-semibold leading-[1.1] tracking-[-0.02em] text-white sm:text-4xl lg:text-[42px]">
              {current.title}
            </h1>

            <p className="mt-2 flex flex-wrap items-center gap-x-2 text-[12px] text-neutral-400 sm:text-[13px]">
              {current.year && <span className="tabular-nums">{current.year}</span>}
              {current.originalLanguage && (
                <>
                  <span aria-hidden className="text-neutral-700">·</span>
                  <span>{tmdbLanguageName(current.originalLanguage)}</span>
                </>
              )}
              {current.genres.length > 0 && (
                <>
                  <span aria-hidden className="text-neutral-700">·</span>
                  <span>{current.genres.slice(0, 2).join(" · ")}</span>
                </>
              )}
            </p>

            {current.overview && (
              <p className="mt-2.5 line-clamp-2 max-w-lg text-[13px] leading-relaxed text-neutral-400 sm:line-clamp-3 sm:text-sm">
                {current.overview}
              </p>
            )}

            <div className="mt-4 flex flex-wrap items-center gap-2.5 sm:mt-5">
              <Link href={detailHref} className="btn-primary">
                <Info className="h-3.5 w-3.5" /> Details
              </Link>
              <Link href={`${detailHref}#trailer`} className="btn-ghost">
                <Clapperboard className="h-3.5 w-3.5" /> Trailer
              </Link>
            </div>
          </div>
        </div>

        {count > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous trending title"
              className="absolute left-3 top-1/2 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-black/45 text-white opacity-70 backdrop-blur transition-opacity duration-200 hover:bg-black/70 focus-visible:opacity-100 sm:flex"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next trending title"
              className="absolute right-3 top-1/2 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-black/45 text-white opacity-70 backdrop-blur transition-opacity duration-200 hover:bg-black/70 focus-visible:opacity-100 sm:flex"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <div className="absolute bottom-4 right-4 hidden items-center gap-1.5 sm:flex">
              {slides.map((title, index) => (
                <button
                  key={title.id}
                  type="button"
                  onClick={() => {
                    setPaused(true);
                    setActive(index);
                  }}
                  aria-label={`Show ${title.title}`}
                  aria-current={index === active % count ? "true" : undefined}
                  className={`h-1 rounded-full transition-all duration-300 ${
                    index === active % count ? "w-6 bg-white" : "w-2.5 bg-white/35 hover:bg-white/60"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
