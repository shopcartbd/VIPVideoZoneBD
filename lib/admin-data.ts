"use client";

import { getSupabaseClient } from "./supabase/client";
import type { Database } from "./supabase/database.types";
import {
  DEFAULT_DOWNLOAD_AD_LINK,
  DEFAULT_DOWNLOAD_COUNTDOWN,
  DOWNLOAD_AD_COUNTDOWN_KEY,
  DOWNLOAD_AD_ENABLED_KEY,
  DOWNLOAD_AD_LINK_KEY,
} from "./admin-constants";
import type {
  Advertisement,
  Category,
  Episode,
  MovieWithCategory,
  Season,
  SeriesWithSeasons,
} from "./types";

type MovieRow = Database["public"]["Tables"]["movies"]["Row"];
type SeriesRow = Database["public"]["Tables"]["series"]["Row"];
type SeasonRow = Database["public"]["Tables"]["seasons"]["Row"];
type EpisodeRow = Database["public"]["Tables"]["episodes"]["Row"];

export interface AdminSettings {
  downloadAdEnabled: boolean;
  downloadCountdown: number;
  /** Sponsor direct link for the first download click ("" = none). */
  downloadAdLink: string;
}

/** Reads all content inclusively (drafts + published) — call only after requireAdmin(). */
export async function getAdminCatalog() {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return {
      supabase: null,
      movies: [] as MovieWithCategory[],
      series: [] as SeriesWithSeasons[],
      categories: [] as Category[],
      advertisements: [] as Advertisement[],
      settings: {
        downloadAdEnabled: false,
        downloadCountdown: DEFAULT_DOWNLOAD_COUNTDOWN,
        downloadAdLink: DEFAULT_DOWNLOAD_AD_LINK,
      } as AdminSettings,
      stats: { movies: 0, series: 0, episodes: 0, categories: 0, downloads: 0, activeAds: 0 },
      isConfigured: false,
    };
  }
  const [moviesRes, seriesRes, seasonsRes, episodesRes, categoriesRes, adsRes, settingsRes] =
    await Promise.all([
      supabase.from("movies").select("*").order("created_at", { ascending: false }),
      supabase.from("series").select("*").order("created_at", { ascending: false }),
      supabase.from("seasons").select("*").order("season_number", { ascending: true }),
      supabase
        .from("episodes")
        .select("*")
        .order("season_id", { ascending: true })
        .order("episode_number", { ascending: true }),
      supabase.from("categories").select("*").order("name", { ascending: true }),
      supabase
        .from("advertisements")
        .select("*")
        .order("display_order", { ascending: true })
        .order("created_at", { ascending: true }),
      supabase.from("site_settings").select("*"),
    ]);

  const categories = (categoriesRes.data ?? []) as Category[];
  const categoryById = new Map(categories.map((c) => [c.id, c]));
  const movies: MovieWithCategory[] = (moviesRes.data ?? []).map((row) => ({
    ...(row as MovieRow),
    category: row.category_id ? categoryById.get(row.category_id) ?? null : null,
  }));
  const seasons = (seasonsRes.data ?? []) as Season[];
  const episodes = (episodesRes.data ?? []) as Episode[];

  const series: SeriesWithSeasons[] = (seriesRes.data ?? []).map((row) => {
    const ownSeasons = seasons
      .filter((s) => s.series_id === row.id)
      .map((season) => ({
        ...season,
        episodes: episodes.filter((e) => e.season_id === season.id || (!e.season_id && e.series_id === row.id)),
      }));
    const covered = new Set(ownSeasons.flatMap((s) => s.episodes.map((e) => e.id)));
    const orphanEpisodes = episodes.filter(
      (e) => e.series_id === row.id && !covered.has(e.id)
    );
    if (orphanEpisodes.length) {
      ownSeasons.unshift({
        id: `${row.id}-unassigned`,
        series_id: row.id,
        season_number: 0,
        title: "Episodes",
        episodes: orphanEpisodes,
      });
    }
    return {
      ...(row as SeriesRow),
      seasons: ownSeasons,
      episodeCount: ownSeasons.reduce((sum, s) => sum + s.episodes.length, 0),
    };
  });

  const settingsMap = new Map(
    (settingsRes.data ?? []).map((s) => [s.setting_key, s.setting_value])
  );
  const rawCountdown = (settingsMap.get(DOWNLOAD_AD_COUNTDOWN_KEY) ?? "").trim();
  const countdownValue = rawCountdown === "" ? NaN : Number(rawCountdown);
  const settings: AdminSettings = {
    downloadAdEnabled: settingsMap.get(DOWNLOAD_AD_ENABLED_KEY) === "true",
    downloadCountdown:
      Number.isFinite(countdownValue) && countdownValue >= 0
        ? Math.floor(countdownValue)
        : DEFAULT_DOWNLOAD_COUNTDOWN,
    downloadAdLink:
      settingsMap.get(DOWNLOAD_AD_LINK_KEY) ?? DEFAULT_DOWNLOAD_AD_LINK,
  };

  return {
    supabase,
    movies,
    series,
    categories,
    advertisements: (adsRes.data ?? []) as Advertisement[],
    settings,
    isConfigured: true,
    stats: {
      movies: movies.length,
      publishedMovies: movies.filter((m) => m.status === "published").length,
      series: series.length,
      episodes: episodes.length,
      categories: categories.length,
      downloads: episodes.filter((e) => Boolean(e.external_download_url)).length +
        movies.filter((m) => Boolean(m.external_download_url)).length,
      activeAds: (adsRes.data ?? []).filter((a) => a.is_active).length,
    },
  };
}
