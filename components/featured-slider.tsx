"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Info, Play, Star } from "lucide-react";
import type { MovieWithCategory } from "@/lib/types";
import { PosterImage } from "./poster-image";
import { splitTags } from "@/lib/utils";

interface FeaturedSliderProps {
  movies: MovieWithCategory[];
}

export function FeaturedSlider({ movies }: FeaturedSliderProps) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  const count = movies.length;

  useEffect(() => {
    if (count <= 1 || paused) return;
    const timer = window.setInterval(() => {
      setActive((index) => (index + 1) % count);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [count, paused]);

  if (!count) return null;
  const current = movies[active % count];

  const go = (direction: number) =>
    setActive((index) => (index + direction + count) % count);

  return (
    <section
      aria-label="Featured movies"
      className="relative overflow-hidden rounded-2xl border border-white/10 bg-ink-900 shadow-2xl shadow-black/50"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Backdrop */}
      <div className="relative h-[440px] sm:h-[500px] lg:h-[560px]">
        <PosterImage
          key={current.id}
          src={current.backdrop_url || current.poster_url}
          alt={current.title}
          seed={active}
          loading="eager"
          className="animate-fade-in-slow h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/65 to-ink-950/20" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink-950/95 via-ink-950/55 to-transparent" />

        {/* Content */}
        <div className="absolute inset-0 flex items-end p-5 sm:items-center sm:p-10 lg:p-14">
          <div key={current.slug} className="animate-slide-up max-w-2xl">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-crimson-600/90 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
                <Star className="h-3 w-3 fill-current" /> Featured
              </span>
              {current.category && (
                <span className="chip border-gold-500/30 text-gold-300">
                  {current.category.name}
                </span>
              )}
              {current.quality && <span className="chip">{current.quality}</span>}
            </div>

            <h1 className="font-display text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
              {current.title}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-medium text-neutral-300 sm:text-sm">
              {current.release_year && <span>{current.release_year}</span>}
              {current.language && (
                <>
                  <span className="text-gold-500">•</span>
                  <span>{current.language}</span>
                </>
              )}
              {current.file_size && (
                <>
                  <span className="text-gold-500">•</span>
                  <span>{current.file_size}</span>
                </>
              )}
              {current.genre && (
                <>
                  <span className="text-gold-500">•</span>
                  <span className="capitalize">{splitTags(current.genre).join(" / ")}</span>
                </>
              )}
            </div>

            {current.description && (
              <p className="mt-4 line-clamp-3 max-w-xl text-sm leading-relaxed text-neutral-300 sm:text-base">
                {current.description}
              </p>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a href={`/movie/${current.slug}/#player`} className="btn-primary">
                <Play className="h-4 w-4 fill-current" /> Watch Now
              </a>
              <a href={`/movie/${current.slug}/`} className="btn-ghost">
                <Info className="h-4 w-4" /> Details
              </a>
            </div>
          </div>
        </div>

        {/* Controls */}
        {count > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous featured movie"
              className="absolute left-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/50 text-white backdrop-blur transition-all hover:border-gold-500/60 hover:bg-crimson-600 sm:flex"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next featured movie"
              className="absolute right-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/50 text-white backdrop-blur transition-all hover:border-gold-500/60 hover:bg-crimson-600 sm:flex"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            <div className="absolute bottom-4 right-5 flex items-center gap-2 sm:bottom-6 sm:right-8">
              {movies.map((movie, index) => (
                <button
                  key={movie.id}
                  type="button"
                  onClick={() => setActive(index)}
                  aria-label={`Show ${movie.title}`}
                  aria-current={index === active ? "true" : undefined}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    index === active
                      ? "w-8 bg-gradient-to-r from-crimson-500 to-gold-500"
                      : "w-2.5 bg-white/35 hover:bg-white/60"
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
