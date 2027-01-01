"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { ArrowLeft, Plus, Save, Trash2 } from "lucide-react";
import { saveSeriesAction, type ActionResult } from "@/lib/admin-actions";
import type { SeriesWithSeasons } from "@/lib/types";
import { Banner, Field, fieldClass, labelClass } from "@/components/admin-ui";

interface EpisodeDraft {
  id?: string;
  episode_number: number;
  title: string;
  description: string;
  thumbnail_url: string;
  duration: string;
  external_video_url: string;
  external_download_url: string;
  status: string;
}

interface SeasonDraft {
  id?: string;
  season_number: number;
  title: string;
  episodes: EpisodeDraft[];
}

function newEpisode(number: number, status = "published"): EpisodeDraft {
  return {
    episode_number: number,
    title: `Episode ${number}`,
    description: "",
    thumbnail_url: "",
    duration: "",
    external_video_url: "",
    external_download_url: "",
    status,
  };
}

function newSeason(number: number, status = "published"): SeasonDraft {
  return {
    season_number: number,
    title: `Season ${number}`,
    episodes: [newEpisode(1, status)],
  };
}

function initialSeasons(series?: SeriesWithSeasons | null): SeasonDraft[] {
  if (!series?.seasons.length) return [newSeason(1, series?.status ?? "published")];
  return series.seasons
    .filter((season) => season.season_number > 0)
    .map((season) => ({
      id: season.id,
      season_number: season.season_number,
      title: season.title ?? `Season ${season.season_number}`,
      episodes: season.episodes.map((ep) => ({
        id: ep.id,
        episode_number: ep.episode_number,
        title: ep.title,
        description: ep.description ?? "",
        thumbnail_url: ep.thumbnail_url ?? "",
        duration: ep.duration ?? "",
        external_video_url: ep.external_video_url ?? "",
        external_download_url: ep.external_download_url ?? "",
        status: ep.status,
      })),
    }));
}

export function SeriesForm({ series }: { series?: SeriesWithSeasons | null }) {
  const [state, formAction, pending] = useActionState<ActionResult, FormData>(
    saveSeriesAction,
    {}
  );
  const [seasons, setSeasons] = useState<SeasonDraft[]>(() => initialSeasons(series));
  const defaultStatus = series?.status ?? "published";

  function updateSeason(index: number, patch: Partial<SeasonDraft>) {
    setSeasons((prev) => prev.map((s, i) => (i === index ? { ...s, ...patch } : s)));
  }

  function updateEpisode(seasonIndex: number, epIndex: number, patch: Partial<EpisodeDraft>) {
    setSeasons((prev) =>
      prev.map((season, si) =>
        si !== seasonIndex
          ? season
          : {
              ...season,
              episodes: season.episodes.map((ep, ei) =>
                ei === epIndex ? { ...ep, ...patch } : ep
              ),
            }
      )
    );
  }

  function addSeason() {
    setSeasons((prev) => [...prev, newSeason(prev.length + 1, defaultStatus)]);
  }

  function addEpisode(seasonIndex: number) {
    setSeasons((prev) =>
      prev.map((season, si) =>
        si !== seasonIndex
          ? season
          : {
              ...season,
              episodes: [
                ...season.episodes,
                newEpisode(
                  Math.max(0, ...season.episodes.map((e) => e.episode_number)) + 1,
                  defaultStatus
                ),
              ],
            }
      )
    );
  }

  return (
    <form action={formAction} className="space-y-6">
      {series && <input type="hidden" name="id" value={series.id} />}
      <input type="hidden" name="seasons_json" value={JSON.stringify(seasons)} />
      {state.error && <Banner tone="error" message={state.error} />}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/admin/series" className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-400 hover:text-white">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to series
        </Link>
        <button type="submit" disabled={pending} className="btn-primary">
          <Save className="h-4 w-4" /> {pending ? "Saving..." : series ? "Update Series" : "Add Series"}
        </button>
      </div>

      {/* Series details */}
      <div className="rounded-card border border-white/10 bg-ink-900 p-5 sm:p-6">
        <h2 className="mb-5 font-display text-base font-bold text-white">Series Details</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Title *">
            <input name="title" required defaultValue={series?.title ?? ""} placeholder="e.g. The Chronicles of River City" className={fieldClass} />
          </Field>
          <Field label="Slug (auto-generated if empty)">
            <input name="slug" defaultValue={series?.slug ?? ""} placeholder="the-chronicles-of-river-city" className={fieldClass} />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Description">
              <textarea name="description" rows={3} defaultValue={series?.description ?? ""} className={fieldClass} />
            </Field>
          </div>
          <Field label="Poster URL">
            <input name="poster_url" type="url" defaultValue={series?.poster_url ?? ""} placeholder="https://example.com/poster.jpg" className={fieldClass} />
          </Field>
          <Field label="Release Year *">
            <input name="release_year" type="number" min={1900} max={2100} required defaultValue={series?.release_year ?? new Date().getFullYear()} className={fieldClass} />
          </Field>
          <Field label="Language">
            <input name="language" defaultValue={series?.language ?? ""} placeholder="Bangla" className={fieldClass} />
          </Field>
          <Field label="Genre" hint="Comma-separated. Add Romance to show this title on the Romance page.">
            <input name="genre" list="genre-suggestions" defaultValue={series?.genre ?? ""} placeholder="Romance, Drama" className={fieldClass} />
            <datalist id="genre-suggestions">
              {["Romance", "Drama", "Action", "Thriller", "Comedy", "Horror", "Crime"].map((g) => <option key={g} value={g} />)}
            </datalist>
          </Field>
          <div className="sm:col-span-2">
            <Field
              label="Official / Legal Watch URL"
              hint="Optional. Only an official platform page, official channel, or content you own/have rights to. Shown publicly as “Watch officially”. Do not add download links for copyrighted series."
            >
              <input name="official_watch_url" type="url" defaultValue={series?.official_watch_url ?? ""} placeholder="https://official-platform.example/title" className={fieldClass} />
            </Field>
          </div>
          <Field label="Status">
            <select name="status" defaultValue={defaultStatus} className={fieldClass}>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
            </select>
          </Field>
        </div>
      </div>

      {/* Seasons & Episodes */}
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-white">Seasons &amp; Episodes</h2>
            <p className="text-xs text-neutral-500">Add external video and download URLs for each episode.</p>
          </div>
          <button type="button" onClick={addSeason} className="btn-ghost text-xs">
            <Plus className="h-4 w-4" /> Add Season
          </button>
        </div>

        {seasons.map((season, seasonIndex) => (
          <div key={season.id ?? `new-season-${seasonIndex}`} className="rounded-card border border-white/10 bg-ink-900 p-5">
            <div className="mb-4 flex flex-wrap items-end gap-3">
              <div className="w-28">
                <Field label="Season #">
                  <input
                    type="number"
                    min={1}
                    value={season.season_number}
                    onChange={(e) => updateSeason(seasonIndex, { season_number: Number(e.target.value) })}
                    className={fieldClass}
                  />
                </Field>
              </div>
              <div className="min-w-[180px] flex-1">
                <Field label="Season Title">
                  <input
                    value={season.title}
                    onChange={(e) => updateSeason(seasonIndex, { title: e.target.value })}
                    className={fieldClass}
                  />
                </Field>
              </div>
              {seasons.length > 1 && (
                <button
                  type="button"
                  onClick={() => setSeasons((prev) => prev.filter((_, i) => i !== seasonIndex))}
                  className="rounded-lg border border-crimson-500/30 bg-crimson-600/10 p-2.5 text-crimson-300 hover:bg-crimson-600/25"
                  aria-label="Remove season"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="space-y-3">
              {season.episodes.map((episode, epIndex) => (
                <div key={episode.id ?? `new-ep-${seasonIndex}-${epIndex}`} className="rounded-lg border border-white/10 bg-ink-950 p-4">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-gold-400">
                      Episode {episode.episode_number}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateSeason(seasonIndex, {
                          episodes: season.episodes.filter((_, i) => i !== epIndex),
                        })
                      }
                      className="rounded-md p-1.5 text-crimson-400 hover:bg-crimson-600/15"
                      aria-label="Remove episode"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <Field label="Ep #">
                      <input
                        type="number"
                        min={1}
                        value={episode.episode_number}
                        onChange={(e) => updateEpisode(seasonIndex, epIndex, { episode_number: Number(e.target.value) })}
                        className={fieldClass}
                      />
                    </Field>
                    <Field label="Title *">
                      <input
                        value={episode.title}
                        onChange={(e) => updateEpisode(seasonIndex, epIndex, { title: e.target.value })}
                        className={fieldClass}
                      />
                    </Field>
                    <Field label="Duration" hint="e.g. 45 min">
                      <input
                        value={episode.duration}
                        onChange={(e) => updateEpisode(seasonIndex, epIndex, { duration: e.target.value })}
                        placeholder="45 min"
                        className={fieldClass}
                      />
                    </Field>
                    <div className="sm:col-span-3">
                      <Field label="Description">
                        <input
                          value={episode.description}
                          onChange={(e) => updateEpisode(seasonIndex, epIndex, { description: e.target.value })}
                          className={fieldClass}
                        />
                      </Field>
                    </div>
                    <Field label="Thumbnail URL">
                      <input
                        type="url"
                        value={episode.thumbnail_url}
                        onChange={(e) => updateEpisode(seasonIndex, epIndex, { thumbnail_url: e.target.value })}
                        placeholder="https://..."
                        className={fieldClass}
                      />
                    </Field>
                    <Field label="External Video URL">
                      <input
                        type="url"
                        value={episode.external_video_url}
                        onChange={(e) => updateEpisode(seasonIndex, epIndex, { external_video_url: e.target.value })}
                        placeholder="https://.../ep1.mp4"
                        className={fieldClass}
                      />
                    </Field>
                    <Field label="External Download URL">
                      <input
                        type="url"
                        value={episode.external_download_url}
                        onChange={(e) => updateEpisode(seasonIndex, epIndex, { external_download_url: e.target.value })}
                        placeholder="https://.../ep1-download.mp4"
                        className={fieldClass}
                      />
                    </Field>
                    <Field label="Status">
                      <select
                        value={episode.status}
                        onChange={(e) => updateEpisode(seasonIndex, epIndex, { status: e.target.value })}
                        className={fieldClass}
                      >
                        <option value="published">Published</option>
                        <option value="draft">Draft</option>
                        <option value="archived">Archived</option>
                      </select>
                    </Field>
                  </div>
                </div>
              ))}
              <button
                type="button"
                onClick={() => addEpisode(seasonIndex)}
                className="btn-ghost w-full text-xs"
              >
                <Plus className="h-4 w-4" /> Add Episode
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-end">
        <button type="submit" disabled={pending} className="btn-primary">
          <Save className="h-4 w-4" /> {pending ? "Saving..." : series ? "Update Series" : "Add Series"}
        </button>
      </div>
      <p className={`${labelClass} text-normal-case font-normal normal-case tracking-normal text-neutral-500`}>
        Note: deleting a season or episode row here takes effect when you save the series.
      </p>
    </form>
  );
}
