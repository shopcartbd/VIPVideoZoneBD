/**
 * TMDB (The Movie Database) client — SERVER ONLY.
 *
 * This module reads `TMDB_READ_ACCESS_TOKEN` from the server environment and
 * must never be imported from a Client Component: the token is a secret and
 * would ship to the browser. Every function degrades gracefully (empty list /
 * null) when the token is missing or TMDB is unreachable, so the site keeps
 * working with only the admin-published Supabase catalog.
 *
 * Scope: TMDB supplies metadata, posters, trailers and "where to watch"
 * provider information only. It does not provide movie streams or downloads,
 * and nothing in this module fabricates them.
 *
 * Attribution (TMDB API terms): the footer carries the required notice
 * "This product uses the TMDB API but is not endorsed or certified by TMDB."
 * Watch-provider data is powered by JustWatch and credited on detail pages.
 */

const TMDB_BASE = "https://api.themoviedb.org/3";
const IMAGE_BASE = "https://image.tmdb.org/t/p";

/** How long TMDB responses stay in the Next.js data cache (ISR). */
const REVALIDATE_SECONDS = 60 * 60; // 1 hour

export type TmdbMediaType = "movie" | "tv";

export interface TmdbTitle {
  id: number;
  mediaType: TmdbMediaType;
  title: string;
  overview: string;
  posterPath: string | null;
  backdropPath: string | null;
  year: number | null;
  rating: number | null;
  voteCount: number;
  genreIds: number[];
  genres: string[];
  originalLanguage: string | null;
  popularity: number;
}

export interface TmdbCastMember {
  id: number;
  name: string;
  character: string | null;
  profilePath: string | null;
}

export interface TmdbProvider {
  id: number;
  name: string;
  logoPath: string | null;
}

export interface TmdbWatchProviders {
  /** TMDB/JustWatch page listing the actual deep links. */
  link: string | null;
  flatrate: TmdbProvider[];
  rent: TmdbProvider[];
  buy: TmdbProvider[];
  free: TmdbProvider[];
}

export interface TmdbDetails extends TmdbTitle {
  tagline: string | null;
  runtimeMinutes: number | null;
  numberOfSeasons: number | null;
  numberOfEpisodes: number | null;
  status: string | null;
  trailerYoutubeKey: string | null;
  cast: TmdbCastMember[];
  similar: TmdbTitle[];
  watchProviders: TmdbWatchProviders | null;
}

export interface TmdbHomeData {
  trending: TmdbTitle[];
  popularMovies: TmdbTitle[];
  topRatedMovies: TmdbTitle[];
  banglaMovies: TmdbTitle[];
  hindiMovies: TmdbTitle[];
  popularSeries: TmdbTitle[];
  /** True when at least one row has titles (token configured + TMDB up). */
  available: boolean;
}

/** TMDB genre ids are stable; a local map avoids an extra request per page. */
const GENRE_NAMES: Record<number, string> = {
  12: "Adventure",
  14: "Fantasy",
  16: "Animation",
  18: "Drama",
  27: "Horror",
  28: "Action",
  35: "Comedy",
  36: "History",
  37: "Western",
  53: "Thriller",
  80: "Crime",
  99: "Documentary",
  878: "Sci-Fi",
  9648: "Mystery",
  10402: "Music",
  10749: "Romance",
  10751: "Family",
  10752: "War",
  10759: "Action & Adventure",
  10762: "Kids",
  10763: "News",
  10764: "Reality",
  10765: "Sci-Fi & Fantasy",
  10766: "Soap",
  10767: "Talk",
  10768: "War & Politics",
  10770: "TV Movie",
};

const LANGUAGE_NAMES: Record<string, string> = {
  bn: "Bangla",
  hi: "Hindi",
  en: "English",
  ta: "Tamil",
  te: "Telugu",
  ml: "Malayalam",
  kn: "Kannada",
  ko: "Korean",
  ja: "Japanese",
  zh: "Chinese",
  es: "Spanish",
  fr: "French",
  ur: "Urdu",
  pa: "Punjabi",
};

export function tmdbLanguageName(code: string | null): string | null {
  if (!code) return null;
  return LANGUAGE_NAMES[code] ?? code.toUpperCase();
}

export function tmdbPosterUrl(path: string | null, size: "w342" | "w500" = "w500"): string | null {
  return path ? `${IMAGE_BASE}/${size}${path}` : null;
}

export function tmdbBackdropUrl(path: string | null): string | null {
  return path ? `${IMAGE_BASE}/w1280${path}` : null;
}

export function tmdbProfileUrl(path: string | null): string | null {
  return path ? `${IMAGE_BASE}/w185${path}` : null;
}

export function tmdbLogoUrl(path: string | null): string | null {
  return path ? `${IMAGE_BASE}/w92${path}` : null;
}

export function isTmdbConfigured(): boolean {
  return Boolean(process.env.TMDB_READ_ACCESS_TOKEN?.trim());
}

async function tmdbFetch<T>(path: string, params: Record<string, string> = {}): Promise<T | null> {
  const token = process.env.TMDB_READ_ACCESS_TOKEN?.trim();
  if (!token) return null;

  const url = new URL(`${TMDB_BASE}${path}`);
  url.searchParams.set("language", "en-US");
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }

  try {
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
      next: { revalidate: REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

interface TmdbListItem {
  id: number;
  media_type?: string;
  title?: string;
  name?: string;
  overview?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  release_date?: string;
  first_air_date?: string;
  vote_average?: number;
  vote_count?: number;
  genre_ids?: number[];
  original_language?: string;
  popularity?: number;
}

function normalizeTitle(item: TmdbListItem, fallbackType: TmdbMediaType): TmdbTitle | null {
  const mediaType =
    item.media_type === "movie" || item.media_type === "tv"
      ? item.media_type
      : fallbackType;
  const title = item.title ?? item.name;
  if (!title || !item.id) return null;
  const date = item.release_date ?? item.first_air_date ?? "";
  const year = date ? Number.parseInt(date.slice(0, 4), 10) : NaN;
  const genreIds = item.genre_ids ?? [];
  return {
    id: item.id,
    mediaType,
    title,
    overview: item.overview ?? "",
    posterPath: item.poster_path ?? null,
    backdropPath: item.backdrop_path ?? null,
    year: Number.isFinite(year) ? year : null,
    rating:
      typeof item.vote_average === "number" && item.vote_average > 0
        ? Math.round(item.vote_average * 10) / 10
        : null,
    voteCount: item.vote_count ?? 0,
    genreIds,
    genres: genreIds.map((id) => GENRE_NAMES[id]).filter(Boolean) as string[],
    originalLanguage: item.original_language ?? null,
    popularity: item.popularity ?? 0,
  };
}

async function tmdbList(
  path: string,
  fallbackType: TmdbMediaType,
  params: Record<string, string> = {},
  limit = 18
): Promise<TmdbTitle[]> {
  const data = await tmdbFetch<{ results?: TmdbListItem[] }>(path, params);
  if (!data?.results) return [];
  return data.results
    .map((item) => normalizeTitle(item, fallbackType))
    .filter((item): item is TmdbTitle => item !== null && item.posterPath !== null)
    .slice(0, limit);
}

export function getTrendingTitles(): Promise<TmdbTitle[]> {
  return tmdbList("/trending/all/week", "movie");
}

export function getPopularMovies(): Promise<TmdbTitle[]> {
  return tmdbList("/movie/popular", "movie", { region: "BD" });
}

export function getTopRatedMovies(): Promise<TmdbTitle[]> {
  return tmdbList("/movie/top_rated", "movie");
}

export function getMoviesByLanguage(language: "bn" | "hi"): Promise<TmdbTitle[]> {
  return tmdbList("/discover/movie", "movie", {
    with_original_language: language,
    sort_by: "popularity.desc",
    "vote_count.gte": "10",
    include_adult: "false",
  });
}

export function getPopularSeries(): Promise<TmdbTitle[]> {
  return tmdbList("/tv/popular", "tv");
}

/** All homepage rows in parallel; each row independently falls back to []. */
export async function getTmdbHomeData(): Promise<TmdbHomeData> {
  const [trending, popularMovies, topRatedMovies, banglaMovies, hindiMovies, popularSeries] =
    await Promise.all([
      getTrendingTitles(),
      getPopularMovies(),
      getTopRatedMovies(),
      getMoviesByLanguage("bn"),
      getMoviesByLanguage("hi"),
      getPopularSeries(),
    ]);
  const available = [
    trending,
    popularMovies,
    topRatedMovies,
    banglaMovies,
    hindiMovies,
    popularSeries,
  ].some((row) => row.length > 0);
  return {
    trending,
    popularMovies,
    topRatedMovies,
    banglaMovies,
    hindiMovies,
    popularSeries,
    available,
  };
}

export function searchTmdb(query: string): Promise<TmdbTitle[]> {
  const q = query.trim();
  if (!q) return Promise.resolve([]);
  return tmdbList(
    "/search/multi",
    "movie",
    { query: q, include_adult: "false" },
    24
  );
}

interface TmdbDetailsResponse extends TmdbListItem {
  tagline?: string;
  runtime?: number;
  episode_run_time?: number[];
  number_of_seasons?: number;
  number_of_episodes?: number;
  status?: string;
  genres?: { id: number; name: string }[];
  videos?: {
    results?: { key: string; site: string; type: string; official?: boolean }[];
  };
  credits?: {
    cast?: {
      id: number;
      name: string;
      character?: string;
      profile_path?: string | null;
      order?: number;
    }[];
  };
  similar?: { results?: TmdbListItem[] };
  "watch/providers"?: {
    results?: Record<
      string,
      {
        link?: string;
        flatrate?: { provider_id: number; provider_name: string; logo_path?: string | null }[];
        rent?: { provider_id: number; provider_name: string; logo_path?: string | null }[];
        buy?: { provider_id: number; provider_name: string; logo_path?: string | null }[];
        free?: { provider_id: number; provider_name: string; logo_path?: string | null }[];
      }
    >;
  };
}

function normalizeProviders(
  list?: { provider_id: number; provider_name: string; logo_path?: string | null }[]
): TmdbProvider[] {
  return (list ?? []).map((provider) => ({
    id: provider.provider_id,
    name: provider.provider_name,
    logoPath: provider.logo_path ?? null,
  }));
}

export async function getTmdbDetails(
  mediaType: TmdbMediaType,
  id: number
): Promise<TmdbDetails | null> {
  if (!Number.isInteger(id) || id <= 0) return null;
  const data = await tmdbFetch<TmdbDetailsResponse>(`/${mediaType}/${id}`, {
    append_to_response: "videos,credits,similar,watch/providers",
  });
  if (!data) return null;

  const base = normalizeTitle(
    { ...data, genre_ids: data.genres?.map((genre) => genre.id) ?? data.genre_ids },
    mediaType
  );
  if (!base) return null;
  if (data.genres?.length) {
    base.genres = data.genres.map((genre) => genre.name);
  }

  const videos = data.videos?.results ?? [];
  const trailer =
    videos.find((video) => video.site === "YouTube" && video.type === "Trailer" && video.official) ??
    videos.find((video) => video.site === "YouTube" && video.type === "Trailer") ??
    videos.find((video) => video.site === "YouTube" && video.type === "Teaser");

  const cast = [...(data.credits?.cast ?? [])]
    .sort((a, b) => (a.order ?? 99) - (b.order ?? 99))
    .slice(0, 14)
    .map((member) => ({
      id: member.id,
      name: member.name,
      character: member.character ?? null,
      profilePath: member.profile_path ?? null,
    }));

  const similar = (data.similar?.results ?? [])
    .map((item) => normalizeTitle(item, mediaType))
    .filter((item): item is TmdbTitle => item !== null && item.posterPath !== null)
    .slice(0, 12);

  const bdProviders = data["watch/providers"]?.results?.BD;
  const watchProviders: TmdbWatchProviders | null = bdProviders
    ? {
        link: bdProviders.link ?? null,
        flatrate: normalizeProviders(bdProviders.flatrate),
        rent: normalizeProviders(bdProviders.rent),
        buy: normalizeProviders(bdProviders.buy),
        free: normalizeProviders(bdProviders.free),
      }
    : null;

  return {
    ...base,
    tagline: data.tagline?.trim() ? data.tagline : null,
    runtimeMinutes: data.runtime ?? data.episode_run_time?.[0] ?? null,
    numberOfSeasons: data.number_of_seasons ?? null,
    numberOfEpisodes: data.number_of_episodes ?? null,
    status: data.status ?? null,
    trailerYoutubeKey: trailer?.key ?? null,
    cast,
    similar,
    watchProviders,
  };
}

/* -------------------------------------------------------------------------- */
/* Browse collections (paginated) + admin import feeds                        */
/* -------------------------------------------------------------------------- */

export type TmdbCollection =
  | "trending"
  | "movies"
  | "series"
  | "bangla"
  | "hindi"
  | "top-rated";

export interface TmdbBrowseOptions {
  page?: number;
  genreId?: number | null;
  year?: number | null;
  sort?: string | null;
}

export interface TmdbBrowseResult {
  titles: TmdbTitle[];
  page: number;
  totalPages: number;
  totalResults: number;
}

/** Genre choices offered in browse filters (movie + TV ids combined). */
export const TMDB_GENRE_FILTERS: { id: number; name: string }[] = [
  { id: 28, name: "Action" },
  { id: 12, name: "Adventure" },
  { id: 16, name: "Animation" },
  { id: 35, name: "Comedy" },
  { id: 80, name: "Crime" },
  { id: 18, name: "Drama" },
  { id: 14, name: "Fantasy" },
  { id: 27, name: "Horror" },
  { id: 9648, name: "Mystery" },
  { id: 10749, name: "Romance" },
  { id: 878, name: "Sci-Fi" },
  { id: 53, name: "Thriller" },
];

export const TMDB_SORT_OPTIONS: { value: string; label: string }[] = [
  { value: "popularity.desc", label: "Most popular" },
  { value: "vote_average.desc", label: "Highest rated" },
  { value: "release_date.desc", label: "Newest first" },
  { value: "release_date.asc", label: "Oldest first" },
];

async function tmdbPaged(
  path: string,
  fallbackType: TmdbMediaType,
  params: Record<string, string>,
  page: number
): Promise<TmdbBrowseResult> {
  const data = await tmdbFetch<{
    results?: TmdbListItem[];
    total_pages?: number;
    total_results?: number;
  }>(path, { ...params, page: String(page) });
  if (!data?.results) return { titles: [], page, totalPages: 0, totalResults: 0 };
  const titles = data.results
    .map((item) => normalizeTitle(item, fallbackType))
    .filter((item): item is TmdbTitle => item !== null && item.posterPath !== null);
  return {
    titles,
    page,
    totalPages: Math.min(data.total_pages ?? 1, 500),
    totalResults: data.total_results ?? titles.length,
  };
}

/**
 * Paginated browse for a collection. Genre/year/sort filters switch the
 * request to TMDB discover (trending has no discover equivalent, so filters
 * there fall back to discover sorted by popularity).
 */
export function browseTmdb(
  collection: TmdbCollection,
  options: TmdbBrowseOptions = {}
): Promise<TmdbBrowseResult> {
  const page = Math.min(Math.max(options.page ?? 1, 1), 500);
  const mediaType: TmdbMediaType = collection === "series" ? "tv" : "movie";
  const hasFilters = Boolean(options.genreId || options.year || options.sort);

  if (!hasFilters) {
    switch (collection) {
      case "trending":
        return tmdbPaged("/trending/all/week", "movie", {}, page);
      case "movies":
        return tmdbPaged("/movie/popular", "movie", { region: "BD" }, page);
      case "series":
        return tmdbPaged("/tv/popular", "tv", {}, page);
      case "top-rated":
        return tmdbPaged("/movie/top_rated", "movie", {}, page);
      case "bangla":
      case "hindi":
        return tmdbPaged(
          "/discover/movie",
          "movie",
          {
            with_original_language: collection === "bangla" ? "bn" : "hi",
            sort_by: "popularity.desc",
            "vote_count.gte": "10",
            include_adult: "false",
          },
          page
        );
    }
  }

  const sort = options.sort ?? "popularity.desc";
  const params: Record<string, string> = {
    sort_by:
      mediaType === "tv" && sort.startsWith("release_date")
        ? sort.replace("release_date", "first_air_date")
        : sort,
    include_adult: "false",
    "vote_count.gte": sort === "vote_average.desc" ? "100" : "10",
  };
  if (collection === "bangla") params.with_original_language = "bn";
  if (collection === "hindi") params.with_original_language = "hi";
  if (options.genreId) params.with_genres = String(options.genreId);
  if (options.year) {
    params[mediaType === "tv" ? "first_air_date_year" : "primary_release_year"] =
      String(options.year);
  }
  return tmdbPaged(`/discover/${mediaType}`, mediaType, params, page);
}

/** New releases for the admin import feed (now playing + on the air). */
export async function getNewReleases(): Promise<TmdbTitle[]> {
  const [movies, series] = await Promise.all([
    tmdbList("/movie/now_playing", "movie", { region: "BD" }, 20),
    tmdbList("/tv/on_the_air", "tv", {}, 20),
  ]);
  return [...movies, ...series].sort((a, b) => b.popularity - a.popularity);
}
