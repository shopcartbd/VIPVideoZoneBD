import type { Metadata } from "next";
import Link from "next/link";
import { HomeCatalog } from "@/components/home-catalog";
import { MediaRow } from "@/components/media-row";
import { TmdbCard } from "@/components/tmdb-card";
import { TmdbHero } from "@/components/tmdb-hero";
import { AdPlaceholder } from "@/components/ad-placeholder";
import { RecentlyViewedRow } from "@/components/watchlist";
import { getTmdbHomeData, type TmdbTitle } from "@/lib/tmdb";

export const metadata: Metadata = {
  title: "VIPVideoZoneBD — Discover Movies & Series",
  description:
    "Discover trending, popular, Bangla and Hindi movies and series with posters, ratings, trailers and where to watch in Bangladesh.",
  openGraph: {
    title: "VIPVideoZoneBD — Discover Movies & Series",
    description:
      "Trending, popular, Bangla and Hindi titles with ratings, trailers and where-to-watch info.",
    type: "website",
  },
};

/** TMDB rows refresh hourly via ISR; the Supabase catalog stays client-side. */
export const revalidate = 3600;

const quickChips = [
  { label: "Trending", href: "/browse/trending/" },
  { label: "Popular Movies", href: "/browse/movies/" },
  { label: "Bangla", href: "/browse/bangla/" },
  { label: "Hindi", href: "/browse/hindi/" },
  { label: "Top Rated", href: "/browse/top-rated/" },
  { label: "Series", href: "/browse/series/" },
  { label: "Action", href: "/browse/movies/?genre=28" },
  { label: "Drama", href: "/browse/movies/?genre=18" },
  { label: "Comedy", href: "/browse/movies/?genre=35" },
  { label: "Thriller", href: "/browse/movies/?genre=53" },
  { label: "Romance", href: "/browse/movies/?genre=10749" },
];

function TmdbRow({
  id,
  eyebrow,
  title,
  titles,
  seeAllHref,
}: {
  id: string;
  eyebrow: string;
  title: string;
  titles: TmdbTitle[];
  seeAllHref: string;
}) {
  if (!titles.length) return null;
  return (
    <MediaRow id={id} eyebrow={eyebrow} title={title} seeAllHref={seeAllHref}>
      {titles.map((item, index) => (
        <TmdbCard key={`${item.mediaType}-${item.id}`} title={item} seed={index} />
      ))}
    </MediaRow>
  );
}

export default async function HomePage() {
  const tmdb = await getTmdbHomeData();
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://vip-video-zone-bd.vercel.app").replace(/\/$/, "");
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: "VIPVideoZoneBD",
        url: `${siteUrl}/`,
        potentialAction: {
          "@type": "SearchAction",
          target: `${siteUrl}/search/?q={query}`,
          "query-input": "required name=query",
        },
      },
      {
        "@type": "ItemList",
        name: "Trending now",
        itemListElement: tmdb.trending.slice(0, 10).map((title, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: title.title,
          url: `${siteUrl}/title/${title.mediaType}/${title.id}/`,
        })),
      },
    ],
  };

  return (
    <div className="container-page pb-10 pt-4 sm:pt-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {tmdb.available ? (
        <div className="space-y-10 sm:space-y-12">
          <TmdbHero titles={tmdb.trending} />

          <nav id="browse" aria-label="Browse by category" className="scroll-mt-20">
            <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
              {quickChips.map((chip) => (
                <Link
                  key={chip.label}
                  href={chip.href}
                  className="shrink-0 rounded-full border border-line px-3.5 py-2 text-[12px] font-medium text-neutral-300 transition-colors hover:border-crimson-500/60 hover:text-white"
                >
                  {chip.label}
                </Link>
              ))}
            </div>
          </nav>

          <RecentlyViewedRow />

          <TmdbRow id="trending" eyebrow="This week" title="Trending now" titles={tmdb.trending} seeAllHref="/browse/trending/" />
          <TmdbRow id="popular-movies" eyebrow="Most watched" title="Popular movies" titles={tmdb.popularMovies} seeAllHref="/browse/movies/" />
          <AdPlaceholder placement="home_between_rows" />

          <TmdbRow id="bangla" eyebrow="বাংলা সিনেমা" title="Bangla movies" titles={tmdb.banglaMovies} seeAllHref="/browse/bangla/" />
          <TmdbRow id="hindi" eyebrow="Bollywood & more" title="Hindi movies" titles={tmdb.hindiMovies} seeAllHref="/browse/hindi/" />
          <TmdbRow id="top-rated" eyebrow="All-time best" title="Top rated" titles={tmdb.topRatedMovies} seeAllHref="/browse/top-rated/" />
          <TmdbRow id="series" eyebrow="Binge-worthy" title="Popular series" titles={tmdb.popularSeries} seeAllHref="/browse/series/" />
        </div>
      ) : null}

      <div className={tmdb.available ? "mt-10 sm:mt-12" : undefined}>
        <HomeCatalog tmdbAvailable={tmdb.available} />
      </div>
    </div>
  );
}
