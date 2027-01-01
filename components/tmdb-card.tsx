import { MediaCard } from "./media-card";
import {
  tmdbLanguageName,
  tmdbPosterUrl,
  type TmdbTitle,
} from "@/lib/tmdb-shared";

/** Poster card for a TMDB title; links to the TMDB detail route. */
export function TmdbCard({ title, seed = 0 }: { title: TmdbTitle; seed?: number }) {
  const href = `/title/${title.mediaType}/${title.id}/`;
  const language = tmdbLanguageName(title.originalLanguage);
  const type = title.mediaType === "tv" ? "series" : "movie";
  return (
    <MediaCard
      href={href}
      title={title.title}
      posterUrl={tmdbPosterUrl(title.posterPath, "w342")}
      seed={seed}
      year={title.year}
      rating={title.rating}
      language={language}
      genre={title.genres[0] ?? null}
      type={type}
      watchItem={{
        key: `${title.mediaType}-${title.id}`,
        href,
        title: title.title,
        posterUrl: tmdbPosterUrl(title.posterPath, "w342"),
        year: title.year,
        rating: title.rating,
        language,
        genre: title.genres[0] ?? null,
        type,
      }}
    />
  );
}
