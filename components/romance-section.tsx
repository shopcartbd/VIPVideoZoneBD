"use client";

import { useEffect, useState } from "react";
import { ExternalLink, Heart } from "lucide-react";
import { getRomanceTitles } from "@/lib/data";
import type { MovieWithCategory, SeriesWithSeasons } from "@/lib/types";
import { MediaCard } from "./media-card";

/**
 * Romance section grid.
 *
 * Shows ONLY titles added by the site owner in the admin panel and tagged
 * with the Romance genre — nothing from TMDB. Each title may carry an
 * official/legal watch link, shown as "Watch officially".
 */
export function RomanceSection() {
  const [data, setData] = useState<{
    movies: MovieWithCategory[];
    series: SeriesWithSeasons[];
  } | null>(null);

  useEffect(() => {
    let active = true;
    getRomanceTitles()
      .then((result) => {
        if (active) setData(result);
      })
      .catch(() => {
        if (active) setData({ movies: [], series: [] });
      });
    return () => {
      active = false;
    };
  }, []);

  if (data === null) {
    return (
      <div
        className="grid grid-cols-3 gap-x-3 gap-y-6 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6"
        aria-label="Loading romantic titles"
      >
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="animate-pulse">
            <div className="aspect-[2/3] rounded-card border border-line bg-ink-850" />
            <div className="mt-2 h-3 w-3/4 rounded bg-ink-800" />
            <div className="mt-1.5 h-2.5 w-1/2 rounded bg-ink-850" />
          </div>
        ))}
      </div>
    );
  }

  const { movies, series } = data;

  if (movies.length === 0 && series.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-card border border-line bg-ink-900 px-6 py-16 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-rose-500/10 text-rose-400">
          <Heart className="h-7 w-7" />
        </span>
        <h2 className="mt-4 font-display text-xl font-bold text-white">
          Romantic picks are on the way
        </h2>
        <p className="mt-2 max-w-md text-sm text-neutral-400">
          We are hand-picking love stories for this corner of the site.
          Check back soon — meanwhile, explore what is trending now.
        </p>
        <a
          href="/browse/trending/"
          className="mt-6 rounded-full bg-crimson-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-crimson-500"
        >
          See trending titles
        </a>
      </div>
    );
  }

  return (
    <div className="space-y-12">
      {movies.length > 0 && (
        <section aria-label="Romantic movies">
          <h2 className="mb-4 font-display text-xl font-bold text-white">
            Romantic movies
          </h2>
          <div className="grid grid-cols-3 gap-x-3 gap-y-6 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6">
            {movies.map((movie, index) => (
              <div key={movie.id}>
                <MediaCard
                  href={`/movie/${movie.slug}/`}
                  title={movie.title}
                  posterUrl={movie.poster_url}
                  seed={index}
                  year={movie.release_year}
                  language={movie.language}
                  genre={movie.genre}
                  rating={movie.tmdb_rating}
                  featured={movie.featured}
                  watchItem={{
                    key: `catalog-${movie.slug}`,
                    href: `/movie/${movie.slug}/`,
                    title: movie.title,
                    posterUrl: movie.poster_url,
                    year: movie.release_year,
                    rating: movie.tmdb_rating,
                    language: movie.language,
                    genre: movie.genre,
                    type: "movie",
                  }}
                />
                {movie.official_watch_url && (
                  <a
                    href={movie.official_watch_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 flex items-center justify-center gap-1.5 rounded-full border border-line bg-ink-900 px-3 py-1.5 text-[11px] font-semibold text-neutral-200 transition-colors hover:border-rose-400/50 hover:text-white"
                  >
                    <ExternalLink className="h-3 w-3" /> Watch officially
                  </a>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {series.length > 0 && (
        <section aria-label="Romantic series">
          <h2 className="mb-4 font-display text-xl font-bold text-white">
            Romantic series
          </h2>
          <div className="grid grid-cols-3 gap-x-3 gap-y-6 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6">
            {series.map((item, index) => (
              <div key={item.id}>
                <MediaCard
                  href={`/series/${item.slug}/`}
                  title={item.title}
                  posterUrl={item.poster_url}
                  seed={index}
                  year={item.release_year}
                  language={item.language}
                  genre={item.genre}
                  rating={item.tmdb_rating}
                  episodeCount={item.episodeCount}
                  type="series"
                  watchItem={{
                    key: `catalog-${item.slug}`,
                    href: `/series/${item.slug}/`,
                    title: item.title,
                    posterUrl: item.poster_url,
                    year: item.release_year,
                    rating: item.tmdb_rating,
                    language: item.language,
                    genre: item.genre,
                    type: "series",
                  }}
                />
                {item.official_watch_url && (
                  <a
                    href={item.official_watch_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 flex items-center justify-center gap-1.5 rounded-full border border-line bg-ink-900 px-3 py-1.5 text-[11px] font-semibold text-neutral-200 transition-colors hover:border-rose-400/50 hover:text-white"
                  >
                    <ExternalLink className="h-3 w-3" /> Watch officially
                  </a>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
