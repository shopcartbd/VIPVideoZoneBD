import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clapperboard, Star, Tv } from "lucide-react";
import { MediaRow } from "@/components/media-row";
import { TmdbCard } from "@/components/tmdb-card";
import { AdPlaceholder } from "@/components/ad-placeholder";
import { RecordRecentView, ShareButton, WatchlistButton } from "@/components/watchlist";
import {
  getTmdbDetails,
  tmdbBackdropUrl,
  tmdbLanguageName,
  tmdbLogoUrl,
  tmdbPosterUrl,
  tmdbProfileUrl,
  type TmdbMediaType,
  type TmdbProvider,
} from "@/lib/tmdb";

export const revalidate = 3600;

interface TitlePageProps {
  params: Promise<{ type: string; id: string }>;
}

function parseParams(type: string, id: string): { mediaType: TmdbMediaType; tmdbId: number } | null {
  if (type !== "movie" && type !== "tv") return null;
  const tmdbId = Number.parseInt(id, 10);
  if (!Number.isInteger(tmdbId) || tmdbId <= 0) return null;
  return { mediaType: type, tmdbId };
}

export async function generateMetadata({ params }: TitlePageProps): Promise<Metadata> {
  const { type, id } = await params;
  const parsed = parseParams(type, id);
  if (!parsed) return { title: "Title not found" };
  const details = await getTmdbDetails(parsed.mediaType, parsed.tmdbId);
  if (!details) return { title: "Title not found" };
  const poster = tmdbPosterUrl(details.posterPath);
  const backdrop = tmdbBackdropUrl(details.backdropPath);
  return {
    title: details.year ? `${details.title} (${details.year})` : details.title,
    description:
      details.overview ||
      `${details.title} — poster, rating, trailer, cast and where to watch in Bangladesh.`,
    alternates: { canonical: `/title/${parsed.mediaType}/${parsed.tmdbId}/` },
    openGraph: {
      title: details.title,
      description: details.overview,
      type: parsed.mediaType === "tv" ? "video.tv_show" : "video.movie",
      url: `/title/${parsed.mediaType}/${parsed.tmdbId}/`,
      images: backdrop || poster ? [{ url: (backdrop ?? poster) as string }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: details.title,
      description: details.overview,
      images: backdrop || poster ? [(backdrop ?? poster) as string] : undefined,
    },
  };
}

function ProviderGroup({ label, providers }: { label: string; providers: TmdbProvider[] }) {
  if (!providers.length) return null;
  return (
    <div>
      <h3 className="text-[12px] font-semibold uppercase tracking-[0.12em] text-neutral-500">
        {label}
      </h3>
      <ul className="mt-2.5 flex flex-wrap gap-2">
        {providers.map((provider) => {
          const logo = tmdbLogoUrl(provider.logoPath);
          return (
            <li
              key={provider.id}
              className="flex items-center gap-2 rounded-btn border border-line bg-white/[0.03] py-1.5 pl-1.5 pr-3"
            >
              {logo && (
                <Image
                  src={logo}
                  alt=""
                  width={28}
                  height={28}
                  className="h-7 w-7 rounded-md object-cover"
                />
              )}
              <span className="text-[13px] font-medium text-neutral-200">{provider.name}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default async function TmdbTitlePage({ params }: TitlePageProps) {
  const { type, id } = await params;
  const parsed = parseParams(type, id);
  if (!parsed) notFound();
  const details = await getTmdbDetails(parsed.mediaType, parsed.tmdbId);
  if (!details) notFound();

  const backdrop = tmdbBackdropUrl(details.backdropPath);
  const poster = tmdbPosterUrl(details.posterPath);
  const providers = details.watchProviders;
  const hasProviders = Boolean(
    providers &&
      (providers.flatrate.length || providers.rent.length || providers.buy.length || providers.free.length)
  );

  const meta = [
    details.year ? String(details.year) : null,
    details.runtimeMinutes ? `${details.runtimeMinutes} min` : null,
    details.numberOfSeasons
      ? `${details.numberOfSeasons} season${details.numberOfSeasons > 1 ? "s" : ""}`
      : null,
    details.numberOfEpisodes ? `${details.numberOfEpisodes} episodes` : null,
    tmdbLanguageName(details.originalLanguage),
    details.genres.length ? details.genres.join(" · ") : null,
  ].filter(Boolean) as string[];

  const savedItem = {
    key: `${parsed.mediaType}-${parsed.tmdbId}`,
    href: `/title/${parsed.mediaType}/${parsed.tmdbId}/`,
    title: details.title,
    posterUrl: tmdbPosterUrl(details.posterPath, "w342"),
    year: details.year,
    rating: details.rating,
    language: tmdbLanguageName(details.originalLanguage),
    genre: details.genres[0] ?? null,
    type: parsed.mediaType === "tv" ? ("series" as const) : ("movie" as const),
  };
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": parsed.mediaType === "tv" ? "TVSeries" : "Movie",
    name: details.title,
    description: details.overview || undefined,
    image: poster ?? undefined,
    datePublished: details.year ? String(details.year) : undefined,
    genre: details.genres.length ? details.genres : undefined,
    aggregateRating:
      details.rating && details.voteCount > 0
        ? {
            "@type": "AggregateRating",
            ratingValue: details.rating,
            ratingCount: details.voteCount,
            bestRating: 10,
          }
        : undefined,
  };

  return (
    <div className="pb-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <RecordRecentView item={savedItem} />
      {/* Backdrop hero */}
      <section className="relative isolate overflow-hidden border-b border-line bg-ink-900">
        {backdrop && (
          <Image
            src={backdrop}
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-center opacity-60"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/70 to-ink-950/20" />
        <div className="container-page relative pb-8 pt-6 sm:pb-10 sm:pt-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-medium text-neutral-300 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to home
          </Link>

          <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-end sm:gap-8">
            {poster && (
              <Image
                src={poster}
                alt={details.title}
                width={342}
                height={513}
                sizes="(max-width: 640px) 144px, 192px"
                className="aspect-[2/3] w-36 shrink-0 rounded-card border border-line object-cover shadow-lift sm:w-48"
              />
            )}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="rounded bg-crimson-500 px-1.5 py-[2px] text-[10px] font-bold uppercase tracking-[0.1em] text-white">
                  {parsed.mediaType === "tv" ? "Series" : "Movie"}
                </span>
                {details.rating && (
                  <span className="flex items-center gap-1 rounded border border-line bg-black/40 px-1.5 py-[2px] text-[10px] font-semibold tabular-nums text-amber-300 backdrop-blur-sm">
                    <Star className="h-2.5 w-2.5 fill-current" />
                    {details.rating.toFixed(1)}
                    {details.voteCount > 0 && (
                      <span className="font-normal text-neutral-400">
                        ({details.voteCount.toLocaleString()} votes)
                      </span>
                    )}
                  </span>
                )}
              </div>

              <h1 className="mt-3 text-3xl font-semibold leading-[1.1] tracking-[-0.02em] text-white sm:text-4xl">
                {details.title}
              </h1>
              {details.tagline && (
                <p className="mt-1.5 text-sm italic text-neutral-400">{details.tagline}</p>
              )}
              {meta.length > 0 && (
                <p className="mt-2.5 flex flex-wrap items-center gap-x-2 text-[13px] text-neutral-400">
                  {meta.map((item, index) => (
                    <span key={`${item}-${index}`} className="flex items-center gap-2">
                      {index > 0 && <span aria-hidden className="text-neutral-700">·</span>}
                      {item}
                    </span>
                  ))}
                </p>
              )}
              {details.overview && (
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-neutral-300">
                  {details.overview}
                </p>
              )}

              <div className="mt-5 flex flex-wrap gap-2.5">
                {details.trailerYoutubeKey && (
                  <a href="#trailer" className="btn-primary">
                    <Clapperboard className="h-3.5 w-3.5" /> Watch trailer
                  </a>
                )}
                {hasProviders && (
                  <a href="#where-to-watch" className="btn-ghost">
                    <Tv className="h-3.5 w-3.5" /> Where to watch
                  </a>
                )}
                <WatchlistButton item={savedItem} large />
                <ShareButton title={details.title} />
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="container-page space-y-12 pt-10">
        {details.trailerYoutubeKey && (
          <section id="trailer" className="scroll-mt-20">
            <div className="section-heading">
              <div>
                <p className="eyebrow mb-1.5">Official video</p>
                <h2 className="section-title">Trailer</h2>
              </div>
            </div>
            <div className="overflow-hidden rounded-card border border-line bg-black">
              <iframe
                title={`${details.title} trailer`}
                src={`https://www.youtube-nocookie.com/embed/${details.trailerYoutubeKey}`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
                className="aspect-video w-full border-0"
              />
            </div>
          </section>
        )}

        {hasProviders && providers && (
          <section id="where-to-watch" className="scroll-mt-20">
            <div className="section-heading">
              <div>
                <p className="eyebrow mb-1.5">Bangladesh</p>
                <h2 className="section-title">Where to watch</h2>
              </div>
            </div>
            <div className="space-y-5 rounded-card border border-line bg-white/[0.02] p-5 sm:p-6">
              <ProviderGroup label="Stream" providers={providers.flatrate} />
              <ProviderGroup label="Free" providers={providers.free} />
              <ProviderGroup label="Rent" providers={providers.rent} />
              <ProviderGroup label="Buy" providers={providers.buy} />
              <p className="text-[11px] leading-relaxed text-neutral-600">
                Availability data powered by JustWatch via TMDB.
                {providers.link && (
                  <>
                    {" "}
                    <a
                      href={providers.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-neutral-400 underline-offset-2 hover:text-white hover:underline"
                    >
                      See viewing options
                    </a>
                  </>
                )}
              </p>
            </div>
          </section>
        )}

        <AdPlaceholder placement="title_below_content" />

        {details.cast.length > 0 && (
          <section>
            <div className="section-heading">
              <div>
                <p className="eyebrow mb-1.5">Top billed</p>
                <h2 className="section-title">Cast</h2>
              </div>
            </div>
            <div className="hscroll -mx-4 gap-4 px-4 pb-1 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0">
              {details.cast.map((member) => {
                const profile = tmdbProfileUrl(member.profilePath);
                return (
                  <div key={member.id} className="w-[104px] shrink-0 snap-start">
                    {profile ? (
                      <Image
                        src={profile}
                        alt={member.name}
                        width={185}
                        height={278}
                        className="aspect-[2/3] w-full rounded-card border border-line object-cover"
                      />
                    ) : (
                      <div className="flex aspect-[2/3] w-full items-center justify-center rounded-card border border-line bg-ink-850 text-lg font-semibold text-neutral-500">
                        {member.name.charAt(0)}
                      </div>
                    )}
                    <p className="mt-2 line-clamp-2 text-[12px] font-medium leading-snug text-neutral-100">
                      {member.name}
                    </p>
                    {member.character && (
                      <p className="mt-0.5 line-clamp-1 text-[11px] text-neutral-500">
                        {member.character}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {details.similar.length > 0 && (
          <MediaRow eyebrow="More like this" title="Similar titles">
            {details.similar.map((item, index) => (
              <TmdbCard key={`${item.mediaType}-${item.id}`} title={item} seed={index} />
            ))}
          </MediaRow>
        )}
      </div>
    </div>
  );
}
