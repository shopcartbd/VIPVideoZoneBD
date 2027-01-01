"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Check, DownloadCloud, Pencil, Search, Star } from "lucide-react";
import { getSupabaseClient } from "@/lib/supabase/client";
import {
  importTmdbTitleAction,
  type TmdbImportPayload,
} from "@/lib/admin-actions";
import { AdminCard, AdminPageHeader, Banner, fieldClass } from "@/components/admin-ui";
import { PageLoading } from "@/components/page-states";

type Mode = "trending" | "new" | "search";

interface ImportedRef {
  id: string;
  slug: string;
}

/**
 * Admin TMDB import screen: trending / new / search titles from TMDB, with
 * one-click import into the catalog as a draft. Only metadata is imported —
 * no video or download links. After importing, Omar edits the draft, adds an
 * official/legal watch link if he has one, and publishes.
 */
export function TmdbImport() {
  const [mode, setMode] = useState<Mode>("trending");
  const [query, setQuery] = useState("");
  const [titles, setTitles] = useState<TmdbImportPayload[]>([]);
  const [imported, setImported] = useState<Record<string, ImportedRef>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);

  const keyOf = (t: TmdbImportPayload) => `${t.mediaType}-${t.tmdbId}`;

  const loadImported = useCallback(async (list: TmdbImportPayload[]) => {
    const supabase = getSupabaseClient();
    if (!supabase || list.length === 0) return;
    const found: Record<string, ImportedRef> = {};
    for (const table of ["movies", "series"] as const) {
      const ids = list
        .filter((t) => (table === "movies" ? t.mediaType === "movie" : t.mediaType === "tv"))
        .map((t) => t.tmdbId);
      if (!ids.length) continue;
      const { data, error: queryError } = await supabase
        .from(table)
        .select("id, slug, tmdb_id")
        .in("tmdb_id", ids);
      if (queryError) {
        // Migration not run yet: fall back to deterministic slug matching.
        const slugs = list.map(
          (t) =>
            `${t.title.toLowerCase().replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-")}-${t.year ?? t.tmdbId}`
        );
        const { data: bySlug } = await supabase
          .from(table)
          .select("id, slug")
          .in("slug", slugs);
        for (const row of bySlug ?? []) {
          const match = list.find(
            (t) =>
              `${t.title.toLowerCase().replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-")}-${t.year ?? t.tmdbId}` ===
              row.slug
          );
          if (match) found[keyOf(match)] = { id: row.id, slug: row.slug };
        }
        continue;
      }
      for (const row of data ?? []) {
        if (row.tmdb_id != null) {
          found[`${table === "movies" ? "movie" : "tv"}-${row.tmdb_id}`] = {
            id: row.id,
            slug: row.slug,
          };
        }
      }
    }
    setImported((prev) => ({ ...prev, ...found }));
  }, []);

  const load = useCallback(
    async (nextMode: Mode, searchQuery = "") => {
      setLoading(true);
      setError(null);
      try {
        const supabase = getSupabaseClient();
        const {
          data: { session },
        } = supabase ? await supabase.auth.getSession() : { data: { session: null } };
        if (!session) throw new Error("Your admin session has expired. Sign in again.");
        const params = new URLSearchParams({ mode: nextMode });
        if (nextMode === "search") params.set("q", searchQuery);
        const response = await fetch(`/api/admin/tmdb/?${params.toString()}`, {
          headers: { Authorization: `Bearer ${session.access_token}` },
        });
        const body = (await response.json()) as {
          titles?: TmdbImportPayload[];
          error?: string;
        };
        if (!response.ok) throw new Error(body.error ?? "Could not load TMDB titles.");
        if (body.error) setError(body.error);
        const list = body.titles ?? [];
        setTitles(list);
        void loadImported(list);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load TMDB titles.");
        setTitles([]);
      } finally {
        setLoading(false);
      }
    },
    [loadImported]
  );

  useEffect(() => {
    void load("trending");
  }, [load]);

  function switchMode(next: Mode) {
    setMode(next);
    setNotice(null);
    if (next !== "search") void load(next);
    else setTitles([]);
  }

  function submitSearch(event: FormEvent) {
    event.preventDefault();
    if (query.trim()) void load("search", query.trim());
  }

  async function importTitle(title: TmdbImportPayload) {
    const key = keyOf(title);
    setBusyKey(key);
    setNotice(null);
    setError(null);
    const result = await importTmdbTitleAction(title);
    setBusyKey(null);
    if (result.error) {
      setError(result.error);
      return;
    }
    if (result.id && result.slug) {
      setImported((prev) => ({ ...prev, [key]: { id: result.id!, slug: result.slug! } }));
    }
    setNotice(
      result.alreadyImported
        ? `"${title.title}" is already in your catalog.`
        : `"${title.title}" imported as a draft. Edit it, add an official/legal watch link if you have one, then publish.` +
            (result.migrationPending
              ? " Note: run the Supabase migration (supabase/migrations/20260102000000_tmdb_import.sql) once so imports are tracked by TMDB id."
              : "")
    );
  }

  const tabs: { value: Mode; label: string }[] = [
    { value: "trending", label: "Trending" },
    { value: "new", label: "New releases" },
    { value: "search", label: "Search TMDB" },
  ];

  return (
    <div>
      <AdminPageHeader
        title="TMDB Import"
        description="New and trending titles from TMDB. Import copies poster, overview, year, rating and genres into your catalog as a draft — then you add an official/legal watch link and publish."
      />
      {error && <Banner tone="error" message={error} />}
      {notice && <Banner tone="success" message={notice} />}

      <div className="mb-5 flex flex-wrap items-center gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => switchMode(tab.value)}
            aria-pressed={mode === tab.value}
            className={`rounded-full border px-3.5 py-2 text-[12px] font-medium transition-colors ${
              mode === tab.value
                ? "border-crimson-500/70 bg-crimson-600/20 text-white"
                : "border-line text-neutral-300 hover:text-white"
            }`}
          >
            {tab.label}
          </button>
        ))}
        {mode === "search" && (
          <form onSubmit={submitSearch} className="flex min-w-[240px] flex-1 gap-2 sm:max-w-sm">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search TMDB titles…"
              aria-label="Search TMDB titles"
              className={fieldClass}
            />
            <button type="submit" className="btn-primary shrink-0 text-xs">
              <Search className="h-4 w-4" /> Search
            </button>
          </form>
        )}
      </div>

      <p className="mb-5 text-xs leading-relaxed text-neutral-500">
        Official/legal links only: after importing, add a watch link only if it is an
        official platform page, an official channel, or content you own or have rights
        to. Download links for copyrighted movies must not be added.
      </p>

      {loading ? (
        <PageLoading label="Loading TMDB titles…" />
      ) : titles.length === 0 ? (
        <AdminCard>
          <p className="py-8 text-center text-sm text-neutral-400">
            {mode === "search"
              ? "Search TMDB above to find titles to import."
              : "No TMDB titles available right now."}
          </p>
        </AdminCard>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {titles.map((title) => {
            const key = keyOf(title);
            const existing = imported[key];
            const editHref = existing
              ? title.mediaType === "tv"
                ? `/admin/series/edit?slug=${existing.slug}`
                : `/admin/movies/edit?id=${existing.id}`
              : null;
            return (
              <AdminCard key={key} className="flex gap-4 p-4">
                {title.posterUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={title.posterUrl}
                    alt=""
                    className="h-28 w-[74px] shrink-0 rounded-lg object-cover"
                    loading="lazy"
                  />
                ) : (
                  <div className="h-28 w-[74px] shrink-0 rounded-lg bg-white/5" />
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-white">{title.title}</p>
                  <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-neutral-400">
                    <span>{title.mediaType === "tv" ? "Series" : "Movie"}</span>
                    {title.year && <span>{title.year}</span>}
                    {title.language && <span>{title.language}</span>}
                    {title.rating != null && (
                      <span className="inline-flex items-center gap-1 text-gold-400">
                        <Star className="h-3 w-3 fill-current" /> {title.rating.toFixed(1)}
                      </span>
                    )}
                  </p>
                  {title.genres.length > 0 && (
                    <p className="mt-1 truncate text-[11px] text-neutral-500">
                      {title.genres.join(", ")}
                    </p>
                  )}
                  <div className="mt-3">
                    {existing && editHref ? (
                      <Link href={editHref} className="btn-ghost text-xs">
                        <Check className="h-3.5 w-3.5 text-emerald-400" /> Imported
                        <Pencil className="h-3.5 w-3.5" /> Edit draft
                      </Link>
                    ) : (
                      <button
                        type="button"
                        disabled={busyKey === key}
                        onClick={() => void importTitle(title)}
                        className="btn-primary text-xs"
                      >
                        <DownloadCloud className="h-4 w-4" />
                        {busyKey === key ? "Importing…" : "Import as draft"}
                      </button>
                    )}
                  </div>
                </div>
              </AdminCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
