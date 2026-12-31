import { MediaCard } from "./media-card";
import {
  tmdbLanguageName,
  tmdbPosterUrl,
  type TmdbTitle,
} from "@/lib/tmdb";

/** Poster card for a TMDB title; links to the TMDB detail route. */
export function TmdbCard({ title, seed = 0 }: { title: TmdbTitle; seed?: number }) {
  return (
    <MediaCard
      href={`/title/${title.mediaType}/${title.id}/`}
      title={title.title}
      posterUrl={tmdbPosterUrl(title.posterPath)}
      seed={seed}
      year={title.year}
      rating={title.rating}
      language={tmdbLanguageName(title.originalLanguage)}
      genre={title.genres[0] ?? null}
      type={title.mediaType === "tv" ? "series" : "movie"}
    />
  );
}
