"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Search, SearchX } from "lucide-react";
import { MediaCard } from "@/components/media-card";
import { searchCatalog } from "@/lib/data";
import { PageLoading } from "@/components/page-states";
import { useAsyncData } from "@/lib/use-async";

export default function SearchPage() {
  return (
    <Suspense fallback={<PageLoading label="Loading search…" />}>
      <SearchView />
    </Suspense>
  );
}

function SearchView() {
  const searchParams = useSearchParams();
  const query = (searchParams.get("q") ?? "").trim();
  const { data, loading } = useAsyncData(
    () => searchCatalog(query),
    query
  );
  const movies = data?.movies ?? [];
  const series = data?.series ?? [];
  const pending = loading && Boolean(query);

  return (
    <div className="container-page py-8 sm:py-12">
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-2 text-xs font-medium text-neutral-400 transition-colors hover:text-white"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to home
      </Link>

      <h1 className="font-display text-2xl font-semibold text-white sm:text-3xl">
        Search <span className="text-gradient-gold">Catalog</span>
      </h1>
      <span className="accent-line" />

      <form action="/search" method="get" role="search" className="mt-6 max-w-xl">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-neutral-500" />
          <input
            type="search"
            name="q"
            defaultValue={query}
            placeholder="Search by title, genre, language or year..."
            aria-label="Search movies and series"
            autoFocus
            className="w-full rounded-card border border-white/15 bg-white/5 py-3 pl-12 pr-28 text-sm text-white placeholder:text-neutral-500 outline-none transition-all focus:border-gold-500/60 focus:ring-2 focus:ring-crimson-500/20"
          />
          <button type="submit" className="btn-primary absolute right-1.5 top-1/2 -translate-y-1/2 px-4 py-2 text-xs">
            Search
          </button>
        </div>
      </form>

      {pending ? (
        <PageLoading label="Searching…" />
      ) : !query ? (
        <div className="mt-12 flex flex-col items-center rounded-card border border-dashed border-white/15 bg-white/5 py-16 text-center">
          <Search className="h-10 w-10 text-neutral-600" />
          <p className="mt-3 text-sm text-neutral-400">Enter a title or genre to start searching.</p>
        </div>
      ) : movies.length === 0 && series.length === 0 ? (
        <div className="mt-12 flex flex-col items-center rounded-card border border-dashed border-white/15 bg-white/5 py-16 text-center">
          <SearchX className="h-10 w-10 text-neutral-600" />
          <p className="mt-3 font-display text-lg font-bold text-white">No results for &ldquo;{query}&rdquo;</p>
          <p className="mt-1 text-sm text-neutral-400">Try a different keyword, genre or year.</p>
        </div>
      ) : (
        <div className="mt-10 space-y-12">
          <p className="text-sm text-neutral-400">
            Found <span className="font-bold text-neutral-200">{movies.length + series.length}</span>{" "}
            {movies.length + series.length === 1 ? "result" : "results"} for &ldquo;{query}&rdquo;
          </p>

          {movies.length > 0 && (
            <section>
              <h2 className="section-title mb-5">Movies</h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5">
                {movies.map((movie, index) => (
                  <MediaCard
                    key={movie.id}
                    href={`/movie/${movie.slug}/`}
                    title={movie.title}
                    posterUrl={movie.poster_url}
                    seed={index}
                    year={movie.release_year}
                    quality={movie.quality}
                    language={movie.language}
                    genre={movie.genre}
                    featured={movie.featured}
                  />
                ))}
              </div>
            </section>
          )}

          {series.length > 0 && (
            <section>
              <h2 className="section-title mb-5">Series</h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5">
                {series.map((item, index) => (
                  <MediaCard
                    key={item.id}
                    href={`/series/${item.slug}/`}
                    title={item.title}
                    posterUrl={item.poster_url}
                    seed={index + 2}
                    year={item.release_year}
                    language={item.language}
                    genre={item.genre}
                    episodeCount={item.episodeCount}
                    type="series"
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
