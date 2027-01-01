/**
 * TMDB types + image/language helpers safe for Client Components.
 * The server-only API client (with the secret token) lives in lib/tmdb.ts;
 * importing that from the browser would bloat the bundle, so client code
 * imports from here instead.
 */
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

const LANGUAGE_NAMES: Record<string, string> = {
  bn: "Bangla", hi: "Hindi", en: "English", ta: "Tamil", te: "Telugu",
  ml: "Malayalam", kn: "Kannada", ko: "Korean", ja: "Japanese", zh: "Chinese",
  es: "Spanish", fr: "French", ur: "Urdu", pa: "Punjabi",
};

export function tmdbLanguageName(code: string | null): string | null {
  if (!code) return null;
  return LANGUAGE_NAMES[code] ?? code.toUpperCase();
}

const IMAGE_BASE = "https://image.tmdb.org/t/p";

export function tmdbPosterUrl(path: string | null, size: "w342" | "w500" = "w500"): string | null {
  return path ? `${IMAGE_BASE}/${size}${path}` : null;
}

export function tmdbBackdropUrl(path: string | null): string | null {
  return path ? `${IMAGE_BASE}/w1280${path}` : null;
}
