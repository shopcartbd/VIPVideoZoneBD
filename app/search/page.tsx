import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Search, SearchX } from "lucide-react";
import { CatalogSearch } from "@/components/catalog-search";
import { TmdbCard } from "@/components/tmdb-card";
import { searchTmdb } from "@/lib/tmdb";

export const metadata: Metadata = {
  title: "Search",
  description: "Search movies and series by title on VIPVideoZoneBD.",
};

export const revalidate = 3600;

interface SearchPageProps {
  searchParams: Promise<{ q?: string }>;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q } = await searchParams;
  const query = (q ?? "").trim();
  const tmdbResults = query ? await searchTmdb(query) : [];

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

      <form action="/search/" method="get" role="search" className="mt-6 max-w-xl">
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

      {!query ? (
        <div className="mt-12 flex flex-col items-center rounded-card border border-dashed border-white/15 bg-white/5 px-6 py-16 text-center">
          <Search className="h-10 w-10 text-neutral-600" />
          <p className="mt-3 text-sm text-neutral-400">
            Enter a title to search our catalog and TMDB.
          </p>
        </div>
      ) : (
        <div className="mt-10 space-y-12">
          <CatalogSearch query={query} />

          {tmdbResults.length > 0 ? (
            <section>
              <h2 className="section-title mb-5">
                Movies &amp; series for &ldquo;{query}&rdquo;
              </h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5">
                {tmdbResults.map((item, index) => (
                  <TmdbCard key={`${item.mediaType}-${item.id}`} title={item} seed={index} />
                ))}
              </div>
              <p className="mt-4 text-[11px] text-neutral-600">
                Title data and posters from TMDB.
              </p>
            </section>
          ) : (
            <div className="flex flex-col items-center rounded-card border border-dashed border-white/15 bg-white/5 px-6 py-16 text-center">
              <SearchX className="h-10 w-10 text-neutral-600" />
              <p className="mt-3 font-display text-lg font-bold text-white">
                No results for &ldquo;{query}&rdquo;
              </p>
              <p className="mt-1 text-sm text-neutral-400">
                Try a different title or check the spelling.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
