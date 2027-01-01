"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowRight, ExternalLink, Heart, Star } from "lucide-react";
import { getRomanceTitles } from "@/lib/data";
import type { MovieWithCategory, SeriesWithSeasons } from "@/lib/types";
import { MediaCard } from "./media-card";
import { PosterImage } from "./poster-image";
import { WatchlistButton } from "./watchlist";

const SERIF = "Georgia, 'Times New Roman', 'Noto Serif Bengali', serif";

type Filter = "all" | "movie" | "series";
type Sort = "newest" | "rating" | "year";

interface RomanceTitle {
  id: string;
  type: "movie" | "series";
  title: string;
  slug: string;
  href: string;
  description: string | null;
  posterUrl: string | null;
  backdropUrl: string | null;
  year: number | null;
  language: string | null;
  genre: string | null;
  rating: number | null;
  featured: boolean;
  episodeCount?: number;
  officialWatchUrl: string | null;
  createdAt: string;
}

function toTitles(
  movies: MovieWithCategory[],
  series: SeriesWithSeasons[]
): RomanceTitle[] {
  return [
    ...movies.map<RomanceTitle>((m) => ({
      id: m.id,
      type: "movie",
      title: m.title,
      slug: m.slug,
      href: `/movie/${m.slug}/`,
      description: m.description,
      posterUrl: m.poster_url,
      backdropUrl: m.backdrop_url,
      year: m.release_year,
      language: m.language,
      genre: m.genre,
      rating: m.tmdb_rating,
      featured: m.featured,
      officialWatchUrl: m.official_watch_url,
      createdAt: m.created_at,
    })),
    ...series.map<RomanceTitle>((s) => ({
      id: s.id,
      type: "series",
      title: s.title,
      slug: s.slug,
      href: `/series/${s.slug}/`,
      description: s.description,
      posterUrl: s.poster_url,
      backdropUrl: null,
      year: s.release_year,
      language: s.language,
      genre: s.genre,
      rating: s.tmdb_rating,
      featured: false,
      episodeCount: s.episodeCount,
      officialWatchUrl: s.official_watch_url,
      createdAt: s.created_at,
    })),
  ];
}

function watchItem(item: RomanceTitle) {
  return {
    key: `catalog-${item.slug}`,
    href: item.href,
    title: item.title,
    posterUrl: item.posterUrl,
    year: item.year,
    rating: item.rating,
    language: item.language,
    genre: item.genre,
    type: item.type,
  };
}

function MetaBadges({ item }: { item: RomanceTitle }) {
  const badges = [
    item.type === "series" ? "Series" : "Movie",
    item.year ? String(item.year) : null,
    item.language,
    item.episodeCount ? `${item.episodeCount} episodes` : null,
  ].filter(Boolean) as string[];
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {badges.map((badge) => (
        <span
          key={badge}
          className="rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-1 text-[11px] font-medium text-neutral-200"
        >
          {badge}
        </span>
      ))}
      {typeof item.rating === "number" && item.rating > 0 && (
        <span className="flex items-center gap-1 rounded-full border border-amber-300/30 bg-amber-400/10 px-2.5 py-1 text-[11px] font-semibold tabular-nums text-amber-300">
          <Star className="h-3 w-3 fill-current" aria-hidden />
          {item.rating.toFixed(1)}
        </span>
      )}
    </div>
  );
}

function FeaturedSpotlight({ item }: { item: RomanceTitle }) {
  return (
    <section
      aria-label={`Featured romance: ${item.title}`}
      className="relative mb-12 overflow-hidden rounded-[22px] border border-rose-400/25 bg-ink-900 shadow-[0_24px_60px_-32px_rgba(225,29,72,0.5)]"
    >
      <div className="grid md:grid-cols-2">
        <a
          href={item.href}
          className="group relative block aspect-[16/10] overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-rose-400 md:aspect-auto md:min-h-[340px]"
        >
          <PosterImage
            src={item.backdropUrl ?? item.posterUrl}
            alt={item.title}
            loading="eager"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-soft motion-safe:group-hover:scale-[1.04]"
          />
          <span
            aria-hidden
            className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent md:bg-gradient-to-r md:from-transparent md:to-ink-900/40"
          />
          <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-rose-600/90 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-white backdrop-blur-sm">
            <Heart className="h-3 w-3 fill-current" aria-hidden />
            Featured love story
          </span>
        </a>

        <div className="relative flex flex-col justify-center px-6 py-7 sm:px-8">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-rose-500/15 blur-3xl"
          />
          <div className="relative">
            <MetaBadges item={item} />
            <h2
              className="mt-3 text-3xl font-bold italic leading-tight text-white sm:text-4xl"
              style={{ fontFamily: SERIF }}
            >
              <a
                href={item.href}
                className="outline-none transition-colors hover:text-rose-200 focus-visible:ring-2 focus-visible:ring-rose-400"
              >
                {item.title}
              </a>
            </h2>
            {item.description && (
              <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-neutral-300">
                {item.description}
              </p>
            )}
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              {item.officialWatchUrl && (
                <a
                  href={item.officialWatchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-rose-600 px-5 text-sm font-semibold text-white shadow-[0_10px_28px_-10px_rgba(225,29,72,0.8)] outline-none transition-colors hover:bg-rose-500 focus-visible:ring-2 focus-visible:ring-rose-300"
                >
                  <ExternalLink className="h-4 w-4" aria-hidden />
                  Watch officially
                </a>
              )}
              <a
                href={item.href}
                className="inline-flex h-11 items-center gap-1.5 rounded-full border border-line bg-white/[0.04] px-5 text-sm font-semibold text-white outline-none transition-colors hover:border-rose-400/50 hover:bg-white/[0.08] focus-visible:ring-2 focus-visible:ring-rose-400"
              >
                Details
                <ArrowRight className="h-4 w-4" aria-hidden />
              </a>
              <WatchlistButton item={watchItem(item)} large />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function RomanceCard({ item, index }: { item: RomanceTitle; index: number }) {
  return (
    <div className="transition-transform duration-300 ease-soft motion-safe:hover:-translate-y-1">
      <MediaCard
        href={item.href}
        title={item.title}
        posterUrl={item.posterUrl}
        seed={index}
        year={item.year}
        language={item.language}
        genre={item.genre}
        rating={item.rating}
        featured={item.featured}
        episodeCount={item.episodeCount}
        type={item.type}
        watchItem={watchItem(item)}
      />
      {item.officialWatchUrl && (
        <a
          href={item.officialWatchUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 flex items-center justify-center gap-1.5 rounded-full border border-rose-400/30 bg-rose-500/[0.08] px-3 py-1.5 text-[11px] font-semibold text-rose-100 outline-none transition-colors hover:border-rose-400/60 hover:bg-rose-500/20 focus-visible:ring-2 focus-visible:ring-rose-400"
        >
          <ExternalLink className="h-3 w-3" aria-hidden /> Watch officially
        </a>
      )}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="relative overflow-hidden rounded-[22px] border border-rose-400/20 bg-[radial-gradient(90%_150%_at_50%_-30%,rgba(244,63,94,0.22),transparent_60%),linear-gradient(160deg,#1d0a12,#0a0b0e_70%)] px-6 py-16 text-center sm:py-20">
      <Heart aria-hidden className="pointer-events-none absolute left-8 top-8 h-8 w-8 -rotate-12 text-rose-400/20" />
      <Heart aria-hidden className="pointer-events-none absolute bottom-10 right-10 h-12 w-12 rotate-12 text-rose-400/15" />
      <Heart aria-hidden className="pointer-events-none absolute right-1/4 top-6 h-5 w-5 rotate-6 text-pink-300/25" />
      <div className="relative mx-auto flex max-w-md flex-col items-center">
        <span className="relative flex h-20 w-20 items-center justify-center">
          <span aria-hidden className="absolute inset-0 rounded-full border border-rose-400/30" />
          <span aria-hidden className="absolute inset-2 rounded-full bg-rose-500/15" />
          <Heart className="relative h-9 w-9 fill-rose-500/30 text-rose-400" aria-hidden />
        </span>
        <h2
          className="mt-6 text-2xl font-bold italic text-white sm:text-3xl"
          style={{ fontFamily: SERIF }}
        >
          Romantic picks are on the way
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-neutral-400">
          We are hand-picking love stories for this corner of the site.
          Check back soon — meanwhile, explore what everyone is watching now.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-2.5">
          <a
            href="/browse/trending/"
            className="inline-flex h-11 items-center gap-2 rounded-full bg-rose-600 px-5 text-sm font-semibold text-white outline-none transition-colors hover:bg-rose-500 focus-visible:ring-2 focus-visible:ring-rose-300"
          >
            See trending titles
            <ArrowRight className="h-4 w-4" aria-hidden />
          </a>
          <a
            href="/browse/movies/"
            className="inline-flex h-11 items-center rounded-full border border-line bg-white/[0.04] px-5 text-sm font-semibold text-white outline-none transition-colors hover:border-rose-400/50 hover:bg-white/[0.08] focus-visible:ring-2 focus-visible:ring-rose-400"
          >
            Browse movies
          </a>
        </div>
      </div>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div aria-label="Loading romantic titles" aria-busy="true">
      <div className="mb-12 grid overflow-hidden rounded-[22px] border border-line bg-ink-900 md:grid-cols-2">
        <div className="skeleton aspect-[16/10] rounded-none md:aspect-auto md:min-h-[340px]" />
        <div className="space-y-3 px-6 py-8 sm:px-8">
          <div className="skeleton h-6 w-40 rounded-full" />
          <div className="skeleton h-10 w-3/4" />
          <div className="skeleton h-3.5 w-full" />
          <div className="skeleton h-3.5 w-5/6" />
          <div className="flex gap-2.5 pt-3">
            <div className="skeleton h-11 w-40 rounded-full" />
            <div className="skeleton h-11 w-28 rounded-full" />
          </div>
        </div>
      </div>
      <div className="mb-6 flex gap-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="skeleton h-9 w-24 rounded-full" />
        ))}
      </div>
      <div className="grid grid-cols-3 gap-x-3 gap-y-6 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i}>
            <div className="skeleton aspect-[2/3] rounded-card" />
            <div className="skeleton mt-2 h-3 w-3/4" />
            <div className="skeleton mt-1.5 h-2.5 w-1/2" />
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Romance section.
 *
 * Shows ONLY titles added by the site owner in the admin panel and tagged
 * with the Romance genre — nothing from TMDB. Each title may carry an
 * official/legal watch link, shown as "Watch officially".
 */
export function RomanceSection() {
  const [titles, setTitles] = useState<RomanceTitle[] | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<Sort>("newest");

  useEffect(() => {
    let active = true;
    getRomanceTitles()
      .then(({ movies, series }) => {
        if (active) setTitles(toTitles(movies, series));
      })
      .catch(() => {
        if (active) setTitles([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const counts = useMemo(
    () => ({
      all: titles?.length ?? 0,
      movie: titles?.filter((t) => t.type === "movie").length ?? 0,
      series: titles?.filter((t) => t.type === "series").length ?? 0,
    }),
    [titles]
  );

  const visible = useMemo(() => {
    if (!titles) return [];
    const filtered = titles.filter((t) => filter === "all" || t.type === filter);
    const sorted = [...filtered];
    if (sort === "rating") {
      sorted.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
    } else if (sort === "year") {
      sorted.sort((a, b) => (b.year ?? 0) - (a.year ?? 0));
    } else {
      sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }
    return sorted;
  }, [titles, filter, sort]);

  if (titles === null) return <LoadingSkeleton />;
  if (titles.length === 0) return <EmptyState />;

  const [featured, ...rest] = visible;

  const chips: { value: Filter; label: string; count: number }[] = [
    { value: "all", label: "All love stories", count: counts.all },
    { value: "movie", label: "Movies", count: counts.movie },
    { value: "series", label: "Series", count: counts.series },
  ];

  return (
    <div>
      {featured && <FeaturedSpotlight item={featured} />}

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter romantic titles">
          {chips.map((chip) => {
            const active = filter === chip.value;
            return (
              <button
                key={chip.value}
                type="button"
                onClick={() => setFilter(chip.value)}
                aria-pressed={active}
                className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-4 text-[13px] font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-rose-400 ${
                  active
                    ? "border-rose-500 bg-rose-600 text-white shadow-[0_8px_24px_-10px_rgba(225,29,72,0.9)]"
                    : "border-line bg-white/[0.04] text-neutral-300 hover:border-rose-400/50 hover:text-white"
                }`}
              >
                {chip.label}
                <span
                  className={`rounded-full px-1.5 text-[11px] tabular-nums ${
                    active ? "bg-white/20 text-white" : "bg-white/[0.07] text-neutral-400"
                  }`}
                >
                  {chip.count}
                </span>
              </button>
            );
          })}
        </div>

        <label className="flex items-center gap-2 text-[13px] text-neutral-400">
          Sort
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value as Sort)}
            className="h-9 rounded-full border border-line bg-ink-900 px-3 text-[13px] font-medium text-neutral-100 outline-none transition-colors hover:border-rose-400/50 focus-visible:ring-2 focus-visible:ring-rose-400"
          >
            <option value="newest">Newest first</option>
            <option value="rating">Top rated</option>
            <option value="year">Release year</option>
          </select>
        </label>
      </div>

      {visible.length === 0 ? (
        <p className="rounded-card border border-line bg-ink-900 px-6 py-12 text-center text-sm text-neutral-400">
          No {filter === "movie" ? "romantic movies" : "romantic series"} here
          yet — try another tab above.
        </p>
      ) : rest.length > 0 ? (
        <section aria-label="More romantic titles">
          <div className="mb-5 flex items-center gap-3">
            <h2
              className="text-xl font-bold italic text-white sm:text-2xl"
              style={{ fontFamily: SERIF }}
            >
              More love stories
            </h2>
            <span aria-hidden className="h-px flex-1 bg-gradient-to-r from-rose-500/50 to-transparent" />
            <Heart className="h-4 w-4 fill-rose-500/40 text-rose-400" aria-hidden />
          </div>
          <div className="grid grid-cols-3 gap-x-3 gap-y-7 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6">
            {rest.map((item, index) => (
              <RomanceCard key={`${item.type}-${item.id}`} item={item} index={index} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
