"use client";

import { getSupabaseClient } from "./supabase/client";
import type { Database } from "./supabase/database.types";
import type {
  Category,
  Episode,
  HomeData,
  MovieWithCategory,
  SeriesWithSeasons,
} from "./types";

type MovieRow = Database["public"]["Tables"]["movies"]["Row"];
type SeriesRow = Database["public"]["Tables"]["series"]["Row"];
type SeasonRow = Database["public"]["Tables"]["seasons"]["Row"];
type EpisodeRow = Database["public"]["Tables"]["episodes"]["Row"];

/** Public site defaults, overridden by rows in `public.site_settings`. */
const defaultSettings: Record<string, string> = {
  site_name: "VIPVideoZoneBD",
  contact_email: "support@vipvideozonebd.com",
};

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
      !process.env.NEXT_PUBLIC_SUPABASE_URL.includes("placeholder")
  );
}

/**
 * Every public catalog read happens in the browser with the anon key, so RLS
 * decides what a visitor can see.
 *
 * The four sample/demo titles that shipped with the design review are
 * filtered out of every public query below, so they never render even while
 * their rows still exist in the database. Delete the rows themselves from
 * Admin -> Movies / Series (see supabase/sample_content.sql).
 */
const SAMPLE_SLUGS = new Set([
  "shadows-of-dhaka",
  "monsoon-line",
  "neon-bazaar",
  "river-city-chronicles",
]);
function getOptionalSupabase() {
  try {
    return getSupabaseClient();
  } catch {
    return null;
  }
}

function attachCategories(
  rows: MovieRow[],
  categories: Category[]
): MovieWithCategory[] {
  const byId = new Map(categories.map((c) => [c.id, c]));
  return rows.map((row) => ({
    ...row,
    category: row.category_id ? byId.get(row.category_id) ?? null : null,
  }));
}

export async function getCategories(): Promise<Category[]> {
  const supabase = getOptionalSupabase();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .order("name", { ascending: true });
  if (error) return [];
  return (data ?? []) as Category[];
}

export async function getPublishedMovies(): Promise<MovieWithCategory[]> {
  const supabase = getOptionalSupabase();
  if (!supabase) return [];
  const [{ data: movieRows, error }, categories] = await Promise.all([
    supabase
      .from("movies")
      .select("*")
      .eq("status", "published")
      .order("created_at", { ascending: false }),
    getCategories(),
  ]);
  if (error || !movieRows) return [];
  return attachCategories(
    (movieRows as MovieRow[]).filter((row) => !SAMPLE_SLUGS.has(row.slug)),
    categories
  );
}

export async function getPublishedSeries(): Promise<SeriesWithSeasons[]> {
  const supabase = getOptionalSupabase();
  if (!supabase) return [];

  const { data: seriesRows, error: seriesError } = await supabase
    .from("series")
    .select("*")
    .eq("status", "published")
    .order("created_at", { ascending: false });
  if (seriesError || !seriesRows) return [];

  const { data: seasonRows } = await supabase
    .from("seasons")
    .select("*")
    .order("season_number", { ascending: true });
  const { data: episodeRows } = await supabase
    .from("episodes")
    .select("*")
    .eq("status", "published")
    .order("episode_number", { ascending: true });

  const seasons = (seasonRows ?? []) as SeasonRow[];
  const episodes = (episodeRows ?? []) as EpisodeRow[];

  return (seriesRows as SeriesRow[])
    .filter((series) => !SAMPLE_SLUGS.has(series.slug))
    .map((series) => {
    const ownSeasons = seasons
      .filter((s) => s.series_id === series.id)
      .map((season) => ({
        ...season,
        episodes: episodes.filter(
          (e) => e.season_id === season.id || (!e.season_id && e.series_id === series.id)
        ),
      }));
    // Episodes without an assigned season still appear under a virtual season.
    const orphanEpisodes = episodes.filter(
      (e) =>
        e.series_id === series.id &&
        !e.season_id &&
        !ownSeasons.some((s) => s.episodes.some((ep) => ep.id === e.id))
    );
    if (orphanEpisodes.length) {
      ownSeasons.unshift({
        id: `${series.id}-unassigned`,
        series_id: series.id,
        season_number: 0,
        title: "Episodes",
        episodes: orphanEpisodes,
      });
    }
    return {
      ...series,
      seasons: ownSeasons,
      episodeCount: ownSeasons.reduce((sum, s) => sum + s.episodes.length, 0),
      };
    });
}

/** An honest, empty home payload — used on errors instead of fake titles. */
function emptyHomeData(
  settings: Record<string, string> = defaultSettings
): HomeData {
  return {
    categories: [],
    featured: [],
    latestMovies: [],
    trendingMovies: [],
    popularSeries: [],
    advertisements: [],
    settings,
  };
}

export async function getHomeData(): Promise<HomeData> {
  const supabase = getOptionalSupabase();
  if (!supabase) return emptyHomeData();

  try {
    const [categories, movies, series, adsResult, settingsResult] = await Promise.all([
      getCategories(),
      getPublishedMovies(),
      getPublishedSeries(),
      supabase
        .from("advertisements")
        .select("*")
        .eq("is_active", true)
        .order("display_order", { ascending: true }),
      supabase.from("site_settings").select("*"),
    ]);

    const settings: Record<string, string> = {};
    for (const row of settingsResult.data ?? []) {
      if (row.setting_value) settings[row.setting_key] = row.setting_value;
    }

    return {
      categories,
      featured: movies.filter((m) => m.featured),
      latestMovies: movies,
      trendingMovies: [...movies]
        .sort((a, b) => (b.release_year ?? 0) - (a.release_year ?? 0))
        .slice(0, 8),
      popularSeries: series.map(({ seasons, ...item }) => ({
        ...item,
        episodeCount: item.episodeCount,
      })),
      advertisements: adsResult.data ?? [],
      settings: { ...defaultSettings, ...settings },
    };
  } catch {
    return emptyHomeData();
  }
}

export async function getMovieBySlug(slug: string): Promise<MovieWithCategory | null> {
  if (SAMPLE_SLUGS.has(slug)) return null;
  const supabase = getOptionalSupabase();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("movies")
    .select("*")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  if (error || !data) return null;

  const categories = await getCategories();
  return attachCategories([data as MovieRow], categories)[0];
}

export async function getRelatedMovies(
  movie: MovieWithCategory,
  limit = 8
): Promise<MovieWithCategory[]> {
  const all = await getPublishedMovies();
  const others = all.filter((m) => m.id !== movie.id);
  const sameCategory = movie.category_id
    ? others.filter((m) => m.category_id === movie.category_id)
    : [];
  const rest = others.filter((m) => !sameCategory.includes(m));
  return [...sameCategory, ...rest].slice(0, limit);
}

export async function getSeriesBySlug(slug: string): Promise<SeriesWithSeasons | null> {
  const all = await getPublishedSeries();
  return all.find((s) => s.slug === slug) ?? null;
}

export async function searchCatalog(query: string): Promise<{
  movies: MovieWithCategory[];
  series: SeriesWithSeasons[];
}> {
  const q = query.trim().toLowerCase();
  if (!q) return { movies: [], series: [] };
  const [movies, series] = await Promise.all([
    getPublishedMovies(),
    getPublishedSeries(),
  ]);
  const matches = (text: (string | null | undefined)[]) =>
    text.some((t) => t?.toLowerCase().includes(q));
  return {
    movies: movies.filter((m) =>
      matches([m.title, m.description, m.genre, m.language, m.category?.name, String(m.release_year ?? "")])
    ),
    series: series.filter((s) =>
      matches([s.title, s.description, s.genre, s.language, String(s.release_year ?? "")])
    ),
  };
}

export interface DownloadableEpisode {
  episode: Episode;
  seriesTitle: string;
  seriesSlug: string;
  seriesPoster: string | null;
}

/**
 * Looks up a published episode for the download interstitial.
 * Uses the public series query so RLS rules (published series + published
 * episodes) apply automatically.
 */
export async function getPublishedEpisodeById(
  id: string
): Promise<DownloadableEpisode | null> {
  const all = await getPublishedSeries();
  for (const series of all) {
    for (const season of series.seasons) {
      const episode = season.episodes.find((item) => item.id === id);
      if (episode) {
        return {
          episode,
          seriesTitle: series.title,
          seriesSlug: series.slug,
          seriesPoster: series.poster_url,
        };
      }
    }
  }
  return null;
}

/**
 * Romance section: ONLY titles Omar added himself in the admin panel and
 * tagged with the Romance genre (or a Romance category). Nothing here comes
 * from TMDB. Sample-title filtering applies via the published queries above.
 */
function isRomance(genre: string | null, categoryName?: string | null): boolean {
  const tokens = `${genre ?? ""},${categoryName ?? ""}`
    .split(",")
    .map((t) => t.trim().toLowerCase());
  return tokens.includes("romance") || tokens.includes("romantic");
}

export async function getRomanceTitles(): Promise<{
  movies: MovieWithCategory[];
  series: SeriesWithSeasons[];
}> {
  const [movies, series] = await Promise.all([
    getPublishedMovies(),
    getPublishedSeries(),
  ]);
  return {
    movies: movies.filter((m) => isRomance(m.genre, m.category?.name)),
    series: series.filter((s) => isRomance(s.genre)),
  };
}
