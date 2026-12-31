"use client";

import Link from "next/link";
import { ArrowRight, Download } from "lucide-react";
import { AdSlot } from "@/components/ad-slot";
import { CategoryFilter } from "@/components/category-filter";
import { FeaturedSlider } from "@/components/featured-slider";
import { MediaCard } from "@/components/media-card";
import { MediaRow } from "@/components/media-row";
import { getHomeData } from "@/lib/data";
import { getActiveAdvertisements } from "@/lib/ads";
import { HomeSkeleton, PageEmpty, PageError } from "@/components/page-states";
import { useAsyncData } from "@/lib/use-async";

export default function HomePage() {
  const { data: loaded, loading, error } = useAsyncData(async () => {
    const [home, advertisements] = await Promise.all([
      getHomeData(),
      getActiveAdvertisements(),
    ]);
    return { home, ads: advertisements };
  });

  if (loading || !loaded) {
    return error ? <PageError message={error} /> : <HomeSkeleton />;
  }

  const data = loaded.home;
  const ads = loaded.ads;
  const featured = data.featured.length ? data.featured.slice(0, 5) : data.latestMovies.slice(0, 5);
  const newReleases = data.latestMovies.slice(0, 12);
  const isEmpty = !data.latestMovies.length && !data.popularSeries.length;

  return (
    <div className="container-page pb-10 pt-4 sm:pt-6">
      <AdSlot advertisements={ads} placement="home_top" />

      {isEmpty ? (
        <PageEmpty
          title="No titles published yet"
          message="This catalog is empty for now. Movies and series published from the admin panel show up here instantly."
          actionLabel="Admin login"
          actionHref="/admin/login/"
        />
      ) : (
        <div className="space-y-10 sm:space-y-12">
          <FeaturedSlider movies={featured} />

          <MediaRow id="new-releases" eyebrow="Just added" title="New releases" seeAllHref="#latest-movies">
            {newReleases.map((movie, index) => (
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
          </MediaRow>

          <AdSlot advertisements={ads} placement="home_mid" />

          <section className="defer-paint scroll-mt-20">
            <div className="section-heading">
              <div>
                <p className="eyebrow mb-1.5">Browse</p>
                <h2 id="categories" className="section-title scroll-mt-20">
                  All movies
                </h2>
              </div>
              <span className="text-[12px] tabular-nums text-neutral-500">
                {data.trendingMovies.length} {data.trendingMovies.length === 1 ? "title" : "titles"}
              </span>
            </div>
            <CategoryFilter categories={data.categories} movies={data.trendingMovies} />
          </section>

          {data.popularSeries.length > 0 && (
            <MediaRow id="popular-series" eyebrow="Binge-worthy" title="Series" seeAllHref="#popular-series">
              {data.popularSeries.map((series, index) => (
                <MediaCard
                  key={series.id}
                  href={`/series/${series.slug}/`}
                  title={series.title}
                  posterUrl={series.poster_url}
                  seed={index + 2}
                  year={series.release_year}
                  language={series.language}
                  genre={series.genre}
                  episodeCount={series.episodeCount}
                  type="series"
                />
              ))}
            </MediaRow>
          )}

          <section className="defer-paint overflow-hidden rounded-card border border-line bg-gradient-to-br from-white/[0.05] to-transparent px-5 py-7 sm:px-8 sm:py-8">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="eyebrow mb-1.5">Offline viewing</p>
                <h2 className="text-lg font-semibold tracking-[-0.01em] text-white sm:text-xl">
                  Download once, watch anywhere
                </h2>
                <p className="mt-1.5 max-w-md text-[13px] leading-relaxed text-neutral-400">
                  Direct links from authorized external hosts. No account, no player install.
                </p>
              </div>
              <Link href={newReleases[0] ? `/download/movie/${newReleases[0].slug}/` : "#latest-movies"} className="btn-ghost shrink-0">
                <Download className="h-3.5 w-3.5" /> How downloads work
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </section>
        </div>
      )}

      <AdSlot advertisements={ads} placement="footer" />
    </div>
  );
}
