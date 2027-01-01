import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { TmdbCard } from "@/components/tmdb-card";
import { AdPlaceholder } from "@/components/ad-placeholder";
import {
  browseTmdb,
  TMDB_GENRE_FILTERS,
  TMDB_SORT_OPTIONS,
  type TmdbCollection,
} from "@/lib/tmdb";

export const COLLECTIONS: Record<
  TmdbCollection,
  { title: string; eyebrow: string; description: string }
> = {
  trending: {
    title: "Trending now",
    eyebrow: "This week",
    description: "The movies and series everyone is talking about this week.",
  },
  movies: {
    title: "Movies",
    eyebrow: "Most watched",
    description: "Popular movies with posters, ratings, trailers and where to watch.",
  },
  series: {
    title: "Series",
    eyebrow: "Binge-worthy",
    description: "Popular TV series with ratings, trailers and where to watch.",
  },
  bangla: {
    title: "Bangla movies",
    eyebrow: "বাংলা সিনেমা",
    description: "Bangla-language cinema, from classics to the latest releases.",
  },
  hindi: {
    title: "Hindi movies",
    eyebrow: "Bollywood & more",
    description: "Hindi-language movies with ratings, trailers and where to watch.",
  },
  "top-rated": {
    title: "Top rated",
    eyebrow: "All-time best",
    description: "The highest-rated movies of all time.",
  },
};

export interface BrowseSearchParams {
  page?: string;
  genre?: string;
  year?: string;
  sort?: string;
}

function parseIntParam(value: string | undefined, min: number, max: number): number | null {
  const parsed = Number.parseInt(value ?? "", 10);
  return Number.isInteger(parsed) && parsed >= min && parsed <= max ? parsed : null;
}

function pageHref(
  collection: TmdbCollection,
  params: BrowseSearchParams,
  page: number
): string {
  const query = new URLSearchParams();
  if (params.genre) query.set("genre", params.genre);
  if (params.year) query.set("year", params.year);
  if (params.sort) query.set("sort", params.sort);
  if (page > 1) query.set("page", String(page));
  const qs = query.toString();
  return `/browse/${collection}/${qs ? `?${qs}` : ""}`;
}

const filterFieldClass =
  "h-10 rounded-btn border border-line bg-white/[0.04] px-3 text-[13px] text-white outline-none transition-colors focus:border-line-strong [&>option]:bg-ink-900";

/** Server-rendered, paginated TMDB browse grid with genre/year/sort filters. */
export async function BrowsePage({
  collection,
  searchParams,
}: {
  collection: TmdbCollection;
  searchParams: BrowseSearchParams;
}) {
  const meta = COLLECTIONS[collection];
  const page = parseIntParam(searchParams.page, 1, 500) ?? 1;
  const genreId = parseIntParam(searchParams.genre, 1, 99999);
  const year = parseIntParam(searchParams.year, 1900, 2100);
  const sort = TMDB_SORT_OPTIONS.some((o) => o.value === searchParams.sort)
    ? (searchParams.sort as string)
    : null;

  const result = await browseTmdb(collection, { page, genreId, year, sort });
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 30 }, (_, i) => currentYear - i);

  return (
    <div className="container-page pb-12 pt-6 sm:pt-8">
      <p className="eyebrow mb-1.5">{meta.eyebrow}</p>
      <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">{meta.title}</h1>
      <p className="mt-2 max-w-2xl text-sm text-neutral-400">{meta.description}</p>

      <form
        method="get"
        action={`/browse/${collection}/`}
        className="mt-6 flex flex-wrap items-center gap-2"
        aria-label={`Filter ${meta.title}`}
      >
        <label className="sr-only" htmlFor="browse-genre">Genre</label>
        <select id="browse-genre" name="genre" defaultValue={genreId ?? ""} className={filterFieldClass}>
          <option value="">All genres</option>
          {TMDB_GENRE_FILTERS.map((genre) => (
            <option key={genre.id} value={genre.id}>{genre.name}</option>
          ))}
        </select>
        <label className="sr-only" htmlFor="browse-year">Year</label>
        <select id="browse-year" name="year" defaultValue={year ?? ""} className={filterFieldClass}>
          <option value="">All years</option>
          {years.map((y) => (
            <option key={y} value={y}>{y}</option>
          ))}
        </select>
        <label className="sr-only" htmlFor="browse-sort">Sort by</label>
        <select id="browse-sort" name="sort" defaultValue={sort ?? ""} className={filterFieldClass}>
          <option value="">Default order</option>
          {TMDB_SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
        <button type="submit" className="btn-primary h-10 px-4 text-[13px]">Apply</button>
        {(genreId || year || sort) && (
          <Link
            href={`/browse/${collection}/`}
            className="px-2 text-[13px] font-medium text-neutral-400 transition-colors hover:text-white"
          >
            Clear filters
          </Link>
        )}
      </form>

      {result.titles.length === 0 ? (
        <div className="mt-12 rounded-card border border-line bg-white/[0.02] px-6 py-14 text-center">
          <p className="font-display text-lg font-semibold text-white">No titles found</p>
          <p className="mx-auto mt-2 max-w-sm text-sm text-neutral-400">
            Nothing matches these filters right now. Try a different genre or year.
          </p>
          <Link href={`/browse/${collection}/`} className="btn-ghost mt-5 text-xs">
            Reset filters
          </Link>
        </div>
      ) : (
        <>
          <p className="mt-6 text-[12px] tabular-nums text-neutral-500">
            Showing {result.titles.length} titles · Page {page}
            {result.totalPages > 1 ? ` of ${result.totalPages}` : ""}
          </p>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {result.titles.map((title, index) => (
              <TmdbCard key={`${title.mediaType}-${title.id}`} title={title} seed={index} />
            ))}
          </div>

          <AdPlaceholder placement="browse_below_grid" className="mt-10" />

          <nav
            aria-label="Browse pages"
            className="mt-10 flex items-center justify-center gap-3"
          >
            {page > 1 ? (
              <Link
                href={pageHref(collection, searchParams, page - 1)}
                className="btn-ghost text-xs"
                rel="prev"
              >
                <ChevronLeft className="h-4 w-4" /> Previous
              </Link>
            ) : (
              <span className="btn-ghost pointer-events-none text-xs opacity-40">
                <ChevronLeft className="h-4 w-4" /> Previous
              </span>
            )}
            <span className="text-[13px] text-neutral-400">
              Page {page}
              {result.totalPages > 1 ? ` of ${result.totalPages}` : ""}
            </span>
            {page < result.totalPages ? (
              <Link
                href={pageHref(collection, searchParams, page + 1)}
                className="btn-ghost text-xs"
                rel="next"
              >
                Next <ChevronRight className="h-4 w-4" />
              </Link>
            ) : (
              <span className="btn-ghost pointer-events-none text-xs opacity-40">
                Next <ChevronRight className="h-4 w-4" />
              </span>
            )}
          </nav>
        </>
      )}
    </div>
  );
}
