"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, ExternalLink, Heart, Star } from "lucide-react";
import { getRomanceTitles } from "@/lib/data";
import type { MovieWithCategory, SeriesWithSeasons } from "@/lib/types";
import { MediaCard } from "./media-card";
import { PosterImage } from "./poster-image";
import { WatchlistButton } from "./watchlist";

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
        <span key={badge} className="chip">
          {badge}
        </span>
      ))}
      {typeof item.rating === "number" && item.rating > 0 && (
        <span className="chip tabular-nums text-amber-300/90">
          <Star className="h-2.5 w-2.5 fill-current" aria-hidden />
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
      className="card mb-10 overflow-hidden sm:mb-12"
    >
      <div className="grid md:grid-cols-[minmax(0,42%)_minmax(0,58%)]">
        <Link
          href={item.href}
          className="group relative block aspect-[16/10] overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-crimson-500 md:aspect-auto md:min-h-[320px]"
        >
          <PosterImage
            src={item.backdropUrl ?? item.posterUrl}
            alt={item.title}
            loading="eager"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-soft motion-safe:group-hover:scale-[1.03]"
          />
          <span
            aria-hidden
            className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent"
          />
          <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded bg-black/70 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-white backdrop-blur-sm">
            <Heart className="h-3 w-3 fill-rose-400 text-rose-400" aria-hidden />
            Featured
          </span>
        </Link>

        <div className="flex flex-col justify-center px-5 py-6 sm:px-8 sm:py-8">
          <MetaBadges item={item} />
          <h2 className="mt-3 text-[22px] font-semibold leading-tight tracking-[-0.01em] text-white sm:text-[26px]">
            <Link
              href={item.href}
              className="outline-none transition-colors hover:text-rose-200 focus-visible:ring-2 focus-visible:ring-crimson-500"
            >
              {item.title}
            </Link>
          </h2>
          {item.description && (
            <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-neutral-400">
              {item.description}
            </p>
          )}
          <div className="mt-5 flex flex-wrap items-center gap-2">
            {item.officialWatchUrl && (
              <a
                href={item.officialWatchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                Watch officially
              </a>
            )}
            <Link href={item.href} className="btn-ghost">
              Details
              <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
            <WatchlistButton item={watchItem(item)} large />
          </div>
        </div>
      </div>
    </section>
  );
}

function RomanceCard({ item, index }: { item: RomanceTitle; index: number }) {
  return (
    <div>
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
          className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-neutral-500 outline-none transition-colors hover:text-neutral-200 focus-visible:ring-2 focus-visible:ring-crimson-500"
        >
          <ExternalLink className="h-2.5 w-2.5" aria-hidden /> Watch officially
        </a>
      )}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="card px-6 py-14 text-center sm:py-16">
      <div className="mx-auto flex max-w-md flex-col items-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full border border-line bg-white/[0.03]">
          <Heart className="h-6 w-6 text-rose-400/80" aria-hidden />
        </span>
        <h2 className="mt-5 section-title">Romantic picks are on the way</h2>
        <p className="mt-2.5 text-sm leading-relaxed text-neutral-400">
          We are hand-picking love stories for this corner of the site. Check
          back soon — meanwhile, explore what everyone is watching now.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Link href="/browse/trending/" className="btn-primary">
            See trending titles
            <ArrowRight className="h-3.5 w-3.5" aria-hidden />
          </Link>
          <Link href="/browse/movies/" className="btn-ghost">
            Browse movies
          </Link>
        </div>
      </div>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div aria-label="Loading romantic titles" aria-busy="true">
      <div className="mb-10 grid overflow-hidden rounded-card border border-line bg-ink-900 md:grid-cols-[minmax(0,42%)_minmax(0,58%)]">
        <div className="skeleton aspect-[16/10] rounded-none md:aspect-auto md:min-h-[320px]" />
        <div className="space-y-3 px-6 py-8">
          <div className="skeleton h-6 w-40 rounded-full" />
          <div className="skeleton h-8 w-3/4" />
          <div className="skeleton h-3.5 w-full" />
          <div className="skeleton h-3.5 w-5/6" />
          <div className="flex gap-2 pt-3">
            <div className="skeleton h-10 w-36 rounded-btn" />
            <div className="skeleton h-10 w-24 rounded-btn" />
          </div>
        </div>
      </div>
      <div className="mb-6 flex gap-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="skeleton h-9 w-24 rounded-btn" />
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
    { value: "all", label: "All", count: counts.all },
    { value: "movie", label: "Movies", count: counts.movie },
    { value: "series", label: "Series", count: counts.series },
  ];

  return (
    <div>
      {featured && <FeaturedSpotlight item={featured} />}

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter romantic titles">
          {chips.map((chip) => {
            const active = filter === chip.value;
            return (
              <button
                key={chip.value}
                type="button"
                onClick={() => setFilter(chip.value)}
                aria-pressed={active}
                className={`inline-flex h-9 items-center gap-1.5 rounded-btn border px-3.5 text-[13px] font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-crimson-500 ${
                  active
                    ? "border-white bg-white text-ink-950"
                    : "border-line bg-white/[0.04] text-neutral-300 hover:border-line-strong hover:text-white"
                }`}
              >
                {chip.label}
                <span
                  className={`text-[11px] tabular-nums ${
                    active ? "text-ink-950/60" : "text-neutral-500"
                  }`}
                >
                  {chip.count}
                </span>
              </button>
            );
          })}
        </div>

        <label className="flex items-center gap-2 text-[12px] text-neutral-500">
          Sort
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value as Sort)}
            className="h-9 rounded-btn border border-line bg-ink-900 px-2.5 text-[13px] font-medium text-neutral-100 outline-none transition-colors hover:border-line-strong focus-visible:ring-2 focus-visible:ring-crimson-500"
          >
            <option value="newest">Newest first</option>
            <option value="rating">Top rated</option>
            <option value="year">Release year</option>
          </select>
        </label>
      </div>

      {visible.length === 0 ? (
        <p className="card px-6 py-12 text-center text-sm text-neutral-400">
          No {filter === "movie" ? "romantic movies" : "romantic series"} here
          yet — try another tab above.
        </p>
      ) : rest.length > 0 ? (
        <section aria-label="More romantic titles">
          <div className="section-heading">
            <div>
              <p className="eyebrow mb-1.5">The rest of the shelf</p>
              <h2 className="section-title">More love stories</h2>
            </div>
            <span className="text-[12px] tabular-nums text-neutral-500">
              {rest.length} {rest.length === 1 ? "title" : "titles"}
            </span>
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
