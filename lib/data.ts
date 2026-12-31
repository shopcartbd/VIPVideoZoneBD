"use client";

import { getSupabaseClient } from "./supabase/client";
import type { Database } from "./supabase/database.types";
import {
  demoCategories,
  demoHomeData,
  demoMovies,
  demoSeries,
} from "./demo-data";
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

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
      !process.env.NEXT_PUBLIC_SUPABASE_URL.includes("placeholder")
  );
}

/**
 * Static deployment: every public read happens in the browser with the anon
 * key, so RLS decides what a visitor can see. When Supabase is not configured
 * yet (or a query fails), the bundled sample catalog keeps the site usable.
 */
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
  if (!supabase) return demoCategories;
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .order("name", { ascending: true });
  return !error && data?.length ? (data as Category[]) : demoCategories;
}

export async function getPublishedMovies(): Promise<MovieWithCategory[]> {
  const supabase = getOptionalSupabase();
  if (!supabase) return demoMovies;
  const [{ data: movieRows, error }, categories] = await Promise.all([
    supabase
      .from("movies")
      .select("*")
      .eq("status", "published")
      .order("created_at", { ascending: false }),
    getCategories(),
  ]);
  if (error || !movieRows?.length) return demoMovies;
  return attachCategories(movieRows as MovieRow[], categories);
}

export async function getPublishedSeries(): Promise<SeriesWithSeasons[]> {
  const supabase = getOptionalSupabase();
  if (!supabase) return demoSeries;

  const { data: seriesRows, error: seriesError } = await supabase
    .from("series")
    .select("*")
    .eq("status", "published")
    .order("created_at", { ascending: false });
  if (seriesError || !seriesRows?.length) return demoSeries;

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

  return (seriesRows as SeriesRow[]).map((series) => {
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

export async function getHomeData(): Promise<HomeData> {
  const supabase = getOptionalSupabase();
  if (!supabase) return demoHomeData;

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

    if (!movies.length && !series.length) return demoHomeData;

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
      settings: { ...demoHomeData.settings, ...settings },
      isDemo: false,
    };
  } catch {
    return demoHomeData;
  }
}

export async function getMovieBySlug(slug: string): Promise<MovieWithCategory | null> {
  const supabase = getOptionalSupabase();
  if (!supabase) return demoMovies.find((m) => m.slug === slug) ?? null;

  const { data, error } = await supabase
    .from("movies")
    .select("*")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  if (error || !data) return demoMovies.find((m) => m.slug === slug) ?? null;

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
 * episodes) and the demo fallback apply automatically.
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
