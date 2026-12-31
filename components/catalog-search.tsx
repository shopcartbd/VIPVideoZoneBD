"use client";

import { MediaCard } from "@/components/media-card";
import { searchCatalog } from "@/lib/data";
import { PosterGridSkeleton } from "@/components/page-states";
import { useAsyncData } from "@/lib/use-async";

/** Admin-published Supabase catalog results for the search page. */
export function CatalogSearch({ query }: { query: string }) {
  const { data, loading } = useAsyncData(() => searchCatalog(query), query);
  const movies = data?.movies ?? [];
  const series = data?.series ?? [];

  if (!query) return null;
  if (loading) return <PosterGridSkeleton count={5} />;
  if (!movies.length && !series.length) return null;

  return (
    <div className="space-y-12">
      {movies.length > 0 && (
        <section>
          <h2 className="section-title mb-5">From our catalog — Movies</h2>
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
          <h2 className="section-title mb-5">From our catalog — Series</h2>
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
  );
}
