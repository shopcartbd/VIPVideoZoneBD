"use client";

import Link from "next/link";
import { Play, Tv } from "lucide-react";
import { AdSlot } from "@/components/ad-slot";
import { CategoryFilter } from "@/components/category-filter";
import { FeaturedSlider } from "@/components/featured-slider";
import { MediaCard } from "@/components/media-card";
import { getHomeData } from "@/lib/data";
import { getActiveAdvertisements } from "@/lib/ads";
import { PageEmpty, PageError, PageLoading } from "@/components/page-states";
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
    return error ? <PageError message={error} /> : <PageLoading label="Loading catalog…" />;
  }

  const data = loaded.home;
  const ads = loaded.ads;
  const featured = data.featured.length ? data.featured.slice(0, 5) : data.latestMovies.slice(0, 5);
  const isEmpty = !data.latestMovies.length && !data.popularSeries.length;

  return (
    <div className="container-page pb-8 pt-5 sm:pt-8">
      <AdSlot advertisements={ads} placement="home_top" />

      {isEmpty ? (
        <PageEmpty
          title="No titles published yet"
          message="This catalog is empty for now. Movies and series published from the admin panel show up here instantly."
          actionLabel="Admin login"
          actionHref="/admin/login/"
        />
      ) : (
        <>
          {/* Featured hero slider */}
          <FeaturedSlider movies={featured} />

          {/* Category filters + responsive 2-column mobile grid */}
          <div className="mt-12 sm:mt-16">
            <CategoryFilter categories={data.categories} movies={data.trendingMovies} />
          </div>

          <AdSlot advertisements={ads} placement="home_mid" />

          {/* Popular series */}
          {data.popularSeries.length > 0 && (
            <section id="popular-series" className="mt-12 scroll-mt-24 sm:mt-16">
              <div className="section-heading">
                <div>
                  <h2 className="section-title">
                    Popular <span className="text-gradient-gold">Series</span>
                  </h2>
                  <span className="accent-line" />
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-neutral-500">
                  <Tv className="h-3.5 w-3.5 text-gold-500" /> Binge-worthy
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5">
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
              </div>
            </section>
          )}
        </>
      )}

      {/* Promo band */}
      <section className="relative mt-14 overflow-hidden rounded-2xl border border-gold-500/20 bg-gradient-to-r from-crimson-700/30 via-ink-900 to-gold-600/20 px-6 py-10 text-center sm:px-12 sm:py-12">
        <div className="absolute -left-16 -top-16 h-48 w-48 rounded-full bg-crimson-600/15 blur-3xl" />
        <div className="absolute -bottom-16 -right-16 h-48 w-48 rounded-full bg-gold-500/15 blur-3xl" />
        <div className="relative z-10">
          <span className="chip border-gold-500/40 text-gold-300">Stream Anywhere</span>
          <h2 className="mt-4 font-display text-2xl font-extrabold text-white sm:text-3xl">
            Big screen or small screen — your watchlist goes with you
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-neutral-300">
            HD streams and direct downloads from authorized external hosts, ready on mobile,
            tablet and desktop.
          </p>
          <Link href={isEmpty ? "/admin/login/" : "#latest-movies"} className="btn-gold mt-6">
            <Play className="h-4 w-4 fill-current" /> Browse Movies
          </Link>
        </div>
      </section>

      <AdSlot advertisements={ads} placement="footer" />
    </div>
  );
}
