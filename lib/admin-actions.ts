"use client";

import { requireAdmin } from "./auth";
import { getSupabaseClient } from "./supabase/client";
import {
  AD_TYPES,
  CONTENT_STATUSES,
  DOWNLOAD_AD_COUNTDOWN_KEY,
  DOWNLOAD_AD_ENABLED_KEY,
  DOWNLOAD_AD_LINK_KEY,
  type AdPlacement,
} from "./admin-constants";
import { isSafeHttpUrl } from "./utils";
import type { ContentStatus } from "./supabase/database.types";

export interface ActionResult {
  error?: string;
  success?: string;
}

/**
 * Static deployment: pages are prebuilt, so "revalidation" means a fresh load.
 * Each action navigates to its list page with a status flag after a successful
 * write, which re-fetches everything from Supabase in the browser.
 */
function revalidateAll() {
  /* no-op — data is always fetched fresh on page load */
}

function goTo(path: string) {
  if (typeof window !== "undefined") window.location.assign(path);
}

function asString(form: FormData, key: string): string {
  const value = form.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function asOptionalString(form: FormData, key: string): string | null {
  return asString(form, key) || null;
}

function asInt(form: FormData, key: string): number | null {
  const value = asString(form, key);
  if (!value) return null;
  const parsed = Number(value);
  return Number.isInteger(parsed) ? parsed : NaN;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);
}

function checkUrl(value: string | null, field: string): string | null {
  if (value && !isSafeHttpUrl(value)) {
    throw new Error(`${field} must be a valid http:// or https:// URL.`);
  }
  return value;
}

function parseStatus(value: string): ContentStatus {
  return (CONTENT_STATUSES as readonly string[]).includes(value)
    ? (value as ContentStatus)
    : "draft";
}

function getStatus(form: FormData): ContentStatus {
  return parseStatus(asString(form, "status"));
}

function getCheckbox(form: FormData, key: string): boolean {
  return form.get(key) === "on" || form.get(key) === "true";
}

function parseJsonArray<T>(raw: string, label: string): T[] {
  if (!raw.trim()) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) throw new Error("not an array");
    return parsed as T[];
  } catch {
    throw new Error(`${label} data is invalid. Please reload and try again.`);
  }
}

/**
 * Every mutation is double-checked:
 *  1. here, so the UI shows a friendly error;
 *  2. in Postgres (`is_admin()` RLS policies), which is the real boundary.
 */
async function requireAdminClient() {
  await requireAdmin();
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error("Supabase is not configured.");
  return supabase;
}

/**
 * Columns added by supabase/migrations/20260102000000_tmdb_import.sql.
 * Until Omar runs that migration in Supabase, writes including them fail with
 * a missing-column error; we retry once without them so the admin keeps
 * working (the official link / tmdb id simply are not stored yet).
 */
const TMDB_IMPORT_COLUMNS = ["tmdb_id", "tmdb_rating", "official_watch_url"] as const;

function isMissingImportColumnError(message: string): boolean {
  return TMDB_IMPORT_COLUMNS.some((column) => message.includes(column));
}

function withoutImportColumns<T extends object>(input: T): T {
  const copy = { ...(input as Record<string, unknown>) };
  for (const column of TMDB_IMPORT_COLUMNS) delete copy[column];
  return copy as T;
}

/* -------------------------------------------------------------------------- */
/* Movies                                                                      */
/* -------------------------------------------------------------------------- */

interface MovieInput {
  title: string;
  slug: string;
  description: string | null;
  poster_url: string | null;
  backdrop_url: string | null;
  category_id: string | null;
  language: string | null;
  genre: string | null;
  release_year: number | null;
  quality: string | null;
  file_size: string | null;
  external_video_url: string | null;
  external_download_url: string | null;
  official_watch_url: string | null;
  status: ContentStatus;
  featured: boolean;
}

function movieInputFromForm(form: FormData): MovieInput {
  const title = asString(form, "title");
  if (!title) throw new Error("Title is required.");
  const rawYear = asInt(form, "release_year");
  if (rawYear === null || rawYear < 1900 || rawYear > 2100) {
    throw new Error("Enter a valid release year between 1900 and 2100.");
  }
  return {
    title,
    slug: slugify(asString(form, "slug") || title) || `movie-${Date.now()}`,
    description: asOptionalString(form, "description"),
    poster_url: checkUrl(asOptionalString(form, "poster_url"), "Poster URL"),
    backdrop_url: checkUrl(asOptionalString(form, "backdrop_url"), "Backdrop URL"),
    category_id: asOptionalString(form, "category_id"),
    language: asOptionalString(form, "language"),
    genre: asOptionalString(form, "genre"),
    release_year: rawYear,
    quality: asOptionalString(form, "quality"),
    file_size: asOptionalString(form, "file_size"),
    external_video_url: checkUrl(asOptionalString(form, "external_video_url"), "External video URL"),
    external_download_url: checkUrl(asOptionalString(form, "external_download_url"), "External download URL"),
    official_watch_url: checkUrl(asOptionalString(form, "official_watch_url"), "Official watch URL"),
    status: getStatus(form),
    featured: getCheckbox(form, "featured"),
  };
}

export async function saveMovieAction(
  _prev: ActionResult,
  form: FormData
): Promise<ActionResult> {
  try {
    const supabase = await requireAdminClient();
    const id = asString(form, "id");
    const input = movieInputFromForm(form);

    const run = (data: MovieInput) =>
      id
        ? supabase.from("movies").update(data).eq("id", id)
        : supabase.from("movies").insert(data);
    let { error } = await run(input);
    if (error && isMissingImportColumnError(error.message)) {
      ({ error } = await run(withoutImportColumns(input)));
    }
    if (error) throw new Error(error.message);

    revalidateAll();
    goTo("/admin/movies?saved=1");
    return { success: "Saved." };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Could not save movie." };
  }
}

export async function deleteMovieAction(form: FormData): Promise<void> {
  const supabase = await requireAdminClient();
  const id = asString(form, "id");
  if (!id) return;
  await supabase.from("movies").delete().eq("id", id);
  revalidateAll();
  goTo("/admin/movies?deleted=1");
}

/* -------------------------------------------------------------------------- */
/* Series, seasons & episodes                                                  */
/* -------------------------------------------------------------------------- */

interface SeasonPayload {
  id?: string;
  season_number: number;
  title: string | null;
  episodes: EpisodePayload[];
}

interface EpisodePayload {
  id?: string;
  episode_number: number;
  title: string;
  description: string | null;
  thumbnail_url: string | null;
  duration: string | null;
  external_video_url: string | null;
  external_download_url: string | null;
  status: string;
}

export async function saveSeriesAction(
  _prev: ActionResult,
  form: FormData
): Promise<ActionResult> {
  try {
    const supabase = await requireAdminClient();
    const id = asString(form, "id");
    const title = asString(form, "title");
    if (!title) throw new Error("Series title is required.");
    const rawYear = asInt(form, "release_year");
    if (rawYear === null || rawYear < 1900 || rawYear > 2100) {
      throw new Error("Enter a valid release year between 1900 and 2100.");
    }

    const seriesData = {
      title,
      slug: slugify(asString(form, "slug") || title) || `series-${Date.now()}`,
      description: asOptionalString(form, "description"),
      poster_url: checkUrl(asOptionalString(form, "poster_url"), "Poster URL"),
      language: asOptionalString(form, "language"),
      genre: asOptionalString(form, "genre"),
      release_year: rawYear,
      official_watch_url: checkUrl(asOptionalString(form, "official_watch_url"), "Official watch URL"),
      status: getStatus(form),
    };

    let seriesId = id;
    if (seriesId) {
      let { error } = await supabase.from("series").update(seriesData).eq("id", seriesId);
      if (error && isMissingImportColumnError(error.message)) {
        ({ error } = await supabase
          .from("series")
          .update(withoutImportColumns(seriesData))
          .eq("id", seriesId));
      }
      if (error) throw new Error(error.message);
    } else {
      let result = await supabase.from("series").insert(seriesData).select("id").single();
      if (result.error && isMissingImportColumnError(result.error.message)) {
        result = await supabase
          .from("series")
          .insert(withoutImportColumns(seriesData))
          .select("id")
          .single();
      }
      if (result.error) throw new Error(result.error.message);
      seriesId = result.data.id;
    }

    // Seasons + episodes sent as a JSON payload from the dynamic form builder.
    const seasons = parseJsonArray<SeasonPayload>(asString(form, "seasons_json"), "Season");

    // Remove seasons/episodes that were deleted in the editor before re-saving.
    if (id) {
      const keptSeasonIds = seasons.filter((s) => s.id).map((s) => s.id as string);
      let removeSeasons = supabase.from("seasons").delete().eq("series_id", seriesId);
      if (keptSeasonIds.length) removeSeasons = removeSeasons.not("id", "in", `(${keptSeasonIds.join(",")})`);
      const { error: seasonDelError } = await removeSeasons;
      if (seasonDelError) throw new Error(seasonDelError.message);

      const keptEpisodeIds = seasons
        .flatMap((s) => s.episodes ?? [])
        .filter((e) => e.id)
        .map((e) => e.id as string);
      let removeEpisodes = supabase.from("episodes").delete().eq("series_id", seriesId);
      if (keptEpisodeIds.length) {
        removeEpisodes = removeEpisodes.not("id", "in", `(${keptEpisodeIds.join(",")})`);
      }
      const { error: epDelError } = await removeEpisodes;
      if (epDelError) throw new Error(epDelError.message);
    }

    for (const season of seasons) {
      const seasonNum = Number(season.season_number);
      if (!Number.isInteger(seasonNum) || seasonNum < 0) {
        throw new Error("Each season needs a valid season number.");
      }
      let seasonId: string | null = season.id ?? null;
      const seasonData = {
        series_id: seriesId,
        season_number: seasonNum,
        title: season.title?.trim() || `Season ${seasonNum}`,
      };
      if (seasonId) {
        const { error } = await supabase
          .from("seasons")
          .update(seasonData)
          .eq("id", seasonId);
        if (error) throw new Error(error.message);
      } else {
        const { data, error } = await supabase
          .from("seasons")
          .insert(seasonData)
          .select("id")
          .single();
        if (error) throw new Error(error.message);
        seasonId = data.id;
      }

      for (const ep of season.episodes ?? []) {
        const epNum = Number(ep.episode_number);
        if (!Number.isInteger(epNum) || epNum < 1) {
          throw new Error("Each episode needs a valid episode number (1 or higher).");
        }
        const epTitle = (ep.title ?? "").trim();
        if (!epTitle) throw new Error(`Episode ${epNum} needs a title.`);
        const epData = {
          series_id: seriesId,
          season_id: seasonId,
          episode_number: epNum,
          title: epTitle,
          description: ep.description?.trim() || null,
          thumbnail_url: checkUrl(ep.thumbnail_url?.trim() || null, "Episode thumbnail URL"),
          duration: ep.duration?.trim() || null,
          external_video_url: checkUrl(
            ep.external_video_url?.trim() || null,
            "Episode external video URL"
          ),
          external_download_url: checkUrl(
            ep.external_download_url?.trim() || null,
            "Episode external download URL"
          ),
          status: parseStatus(ep.status ?? seriesData.status),
        };
        if (ep.id) {
          const { error } = await supabase.from("episodes").update(epData).eq("id", ep.id);
          if (error) throw new Error(error.message);
        } else {
          const { error } = await supabase.from("episodes").insert(epData);
          if (error) throw new Error(error.message);
        }
      }
    }

    revalidateAll();
    goTo("/admin/series?saved=1");
    return { success: "Saved." };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Could not save series." };
  }
}

export async function deleteSeriesAction(form: FormData): Promise<void> {
  const supabase = await requireAdminClient();
  const id = asString(form, "id");
  if (!id) return;
  // Episodes & seasons cascade on series deletion (see migration FK rules).
  await supabase.from("series").delete().eq("id", id);
  revalidateAll();
  goTo("/admin/series?deleted=1");
}

export async function deleteEpisodeAction(form: FormData): Promise<void> {
  const supabase = await requireAdminClient();
  const id = asString(form, "id");
  const seriesSlug = asString(form, "series_slug");
  if (!id) return;
  await supabase.from("episodes").delete().eq("id", id);
  revalidateAll();
  goTo(seriesSlug ? `/admin/series/edit?slug=${seriesSlug}&deleted=1` : "/admin/series?deleted=1");
}

/* -------------------------------------------------------------------------- */
/* TMDB import (admin)                                                         */
/* -------------------------------------------------------------------------- */

export interface TmdbImportPayload {
  tmdbId: number;
  mediaType: "movie" | "tv";
  title: string;
  overview: string;
  posterUrl: string | null;
  backdropUrl: string | null;
  year: number | null;
  rating: number | null;
  genres: string[];
  language: string | null;
}

export interface TmdbImportResult {
  error?: string;
  /** Catalog row id + slug when imported (or already present). */
  id?: string;
  slug?: string;
  alreadyImported?: boolean;
  /** True when the tmdb_id column does not exist yet (migration not run). */
  migrationPending?: boolean;
}

/**
 * One-click import of a TMDB title into the catalog as a DRAFT.
 * Only metadata is copied (title, poster, overview, year, rating, genres);
 * no video/download links are created. Omar then edits the draft, adds an
 * official/legal watch link if he has one, and publishes when ready.
 */
export async function importTmdbTitleAction(
  payload: TmdbImportPayload
): Promise<TmdbImportResult> {
  try {
    const supabase = await requireAdminClient();
    const table = payload.mediaType === "tv" ? "series" : "movies";
    const baseSlug =
      slugify(payload.title) || `${payload.mediaType}-${payload.tmdbId}`;
    const slug = `${baseSlug}-${payload.year ?? payload.tmdbId}`;

    // Already imported? Prefer tmdb_id; fall back to the deterministic slug
    // when the migration has not been run yet.
    let migrationPending = false;
    const byTmdb = await supabase
      .from(table)
      .select("id, slug")
      .eq("tmdb_id", payload.tmdbId)
      .maybeSingle();
    if (byTmdb.error && isMissingImportColumnError(byTmdb.error.message)) {
      migrationPending = true;
    } else if (byTmdb.data) {
      return { id: byTmdb.data.id, slug: byTmdb.data.slug, alreadyImported: true };
    }
    if (migrationPending) {
      const bySlug = await supabase
        .from(table)
        .select("id, slug")
        .eq("slug", slug)
        .maybeSingle();
      if (bySlug.data) {
        return {
          id: bySlug.data.id,
          slug: bySlug.data.slug,
          alreadyImported: true,
          migrationPending,
        };
      }
    }

    const common = {
      title: payload.title,
      slug,
      description: payload.overview || null,
      poster_url: payload.posterUrl,
      language: payload.language,
      genre: payload.genres.length ? payload.genres.join(", ") : null,
      release_year: payload.year,
      status: "draft" as ContentStatus,
    };
    const full =
      table === "movies"
        ? {
            ...common,
            backdrop_url: payload.backdropUrl,
            tmdb_id: payload.tmdbId,
            tmdb_rating: payload.rating,
          }
        : { ...common, tmdb_id: payload.tmdbId, tmdb_rating: payload.rating };

    let result = await supabase.from(table).insert(full).select("id, slug").single();
    if (result.error && isMissingImportColumnError(result.error.message)) {
      migrationPending = true;
      const stripped = withoutImportColumns(full);
      result = await supabase.from(table).insert(stripped).select("id, slug").single();
    }
    if (result.error) throw new Error(result.error.message);

    return { id: result.data.id, slug: result.data.slug, migrationPending };
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Could not import this title.",
    };
  }
}

/* -------------------------------------------------------------------------- */
/* Categories                                                                  */
/* -------------------------------------------------------------------------- */

export async function saveCategoryAction(
  _prev: ActionResult,
  form: FormData
): Promise<ActionResult> {
  try {
    const supabase = await requireAdminClient();
    const id = asString(form, "id");
    const name = asString(form, "name");
    if (!name) throw new Error("Category name is required.");
    const data = {
      name,
      slug: slugify(asString(form, "slug") || name) || `category-${Date.now()}`,
    };
    const query = id
      ? supabase.from("categories").update(data).eq("id", id)
      : supabase.from("categories").insert(data);
    const { error } = await query;
    if (error) throw new Error(error.message);
    revalidateAll();
    goTo("/admin/categories?saved=1");
    return { success: "Saved." };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Could not save category." };
  }
}

export async function deleteCategoryAction(form: FormData): Promise<void> {
  const supabase = await requireAdminClient();
  const id = asString(form, "id");
  if (!id) return;
  await supabase.from("categories").delete().eq("id", id);
  revalidateAll();
  goTo("/admin/categories?deleted=1");
}

/* -------------------------------------------------------------------------- */
/* Advertisements                                                              */
/* -------------------------------------------------------------------------- */

export async function saveAdvertisementAction(
  _prev: ActionResult,
  form: FormData
): Promise<ActionResult> {
  try {
    const supabase = await requireAdminClient();
    const id = asString(form, "id");
    const name = asString(form, "name");
    const placement = asString(form, "placement");
    const adType = asString(form, "ad_type");
    const adCode = asString(form, "ad_code");
    if (!name) throw new Error("Ad name is required.");
    if (!placement) throw new Error("Select a placement.");
    if (!adCode) throw new Error("Paste the ad code (e.g. Adsterra script) — it cannot be empty.");
    if (!(AD_TYPES as readonly { value: string }[]).some((t) => t.value === adType)) {
      throw new Error("Select a valid ad type.");
    }
    const order = Number(asString(form, "display_order") || "0");
    const data = {
      name,
      placement,
      ad_type: adType,
      ad_code: adCode,
      is_active: getCheckbox(form, "is_active"),
      display_order: Number.isInteger(order) ? order : 0,
    };
    const query = id
      ? supabase.from("advertisements").update(data).eq("id", id)
      : supabase.from("advertisements").insert(data);
    const { error } = await query;
    if (error) throw new Error(error.message);
    revalidateAll();
    goTo("/admin/advertisements?saved=1");
    return { success: "Saved." };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Could not save advertisement." };
  }
}

export async function toggleAdvertisementAction(form: FormData): Promise<void> {
  const supabase = await requireAdminClient();
  const id = asString(form, "id");
  const isActive = asString(form, "is_active") === "true";
  if (id) await supabase.from("advertisements").update({ is_active: isActive }).eq("id", id);
  revalidateAll();
  goTo("/admin/advertisements?updated=1");
}

export async function reorderAdvertisementAction(form: FormData): Promise<void> {
  const supabase = await requireAdminClient();
  const id = asString(form, "id");
  const direction = asString(form, "direction");
  if (!id) return;
  const { data: ads } = await supabase
    .from("advertisements")
    .select("id, display_order")
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: true });
  if (!ads) return;
  const index = ads.findIndex((a) => a.id === id);
  const swapIndex = direction === "up" ? index - 1 : index + 1;
  if (index < 0 || swapIndex < 0 || swapIndex >= ads.length) return;
  const current = ads[index];
  const other = ads[swapIndex];
  await Promise.all([
    supabase.from("advertisements").update({ display_order: other.display_order }).eq("id", current.id),
    supabase.from("advertisements").update({ display_order: current.display_order }).eq("id", other.id),
  ]);
  revalidateAll();
  goTo("/admin/advertisements?updated=1");
}

export async function deleteAdvertisementAction(form: FormData): Promise<void> {
  const supabase = await requireAdminClient();
  const id = asString(form, "id");
  if (id) await supabase.from("advertisements").delete().eq("id", id);
  revalidateAll();
  goTo("/admin/advertisements?deleted=1");
}

/* -------------------------------------------------------------------------- */
/* Download settings                                                           */
/* -------------------------------------------------------------------------- */

export async function saveDownloadSettingsAction(
  _prev: ActionResult,
  form: FormData
): Promise<ActionResult> {
  try {
    const supabase = await requireAdminClient();
    const enabled = getCheckbox(form, "download_ad_enabled");
    const countdown = Number(asString(form, "download_ad_countdown"));
    if (!Number.isInteger(countdown) || countdown < 0 || countdown > 60) {
      throw new Error("Countdown must be a whole number between 0 and 60 seconds.");
    }
    // Sponsor link for the first download click: empty = step removed.
    const adLink = asString(form, "download_ad_link").trim();
    if (adLink !== "" && !isSafeHttpUrl(adLink)) {
      throw new Error("The sponsor download link must start with http:// or https://");
    }
    const rows = [
      { setting_key: DOWNLOAD_AD_ENABLED_KEY, setting_value: String(enabled) },
      { setting_key: DOWNLOAD_AD_COUNTDOWN_KEY, setting_value: String(countdown) },
      { setting_key: DOWNLOAD_AD_LINK_KEY, setting_value: adLink },
    ];
    for (const row of rows) {
      const { error } = await supabase
        .from("site_settings")
        .upsert(row, { onConflict: "setting_key" });
      if (error) throw new Error(error.message);
    }
    revalidateAll();
    return { success: "Download settings saved." };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Could not save settings." };
  }
}

/* -------------------------------------------------------------------------- */
/* Auth                                                                        */
/* -------------------------------------------------------------------------- */

export async function adminSignInAction(
  _prev: ActionResult,
  form: FormData
): Promise<ActionResult> {
  const email = asString(form, "email");
  const password = asString(form, "password");
  if (!email || !password) return { error: "Email and password are required." };

  const supabase = getSupabaseClient();
  if (!supabase) return { error: "Supabase is not configured." };
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: "Invalid email or password." };

  // Verify admin role BEFORE allowing access — sign out non-admin users.
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = user
    ? await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle()
    : { data: null };
  if (profile?.role !== "admin") {
    await supabase.auth.signOut();
    return { error: "This account does not have administrator access." };
  }

  goTo("/admin/");
  return { success: "Signed in." };
}

export async function adminSignOutAction(): Promise<void> {
  const supabase = getSupabaseClient();
  await supabase?.auth.signOut();
  goTo("/admin/login/");
}

/* -------------------------------------------------------------------------- */

export type { AdPlacement };
