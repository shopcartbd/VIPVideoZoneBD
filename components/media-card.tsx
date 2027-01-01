import { Play, Star } from "lucide-react";
import { PosterImage } from "./poster-image";
import { WatchlistButton } from "./watchlist";
import type { SavedTitle } from "@/lib/watchlist";

interface MediaCardProps {
  href: string;
  title: string;
  posterUrl?: string | null;
  seed?: number;
  year?: number | null;
  quality?: string | null;
  language?: string | null;
  genre?: string | null;
  episodeCount?: number;
  type?: "movie" | "series";
  featured?: boolean;
  /** TMDB-style average rating (0–10), shown as a star badge. */
  rating?: number | null;
  /** When set, a bookmark toggle is overlaid on the poster. */
  watchItem?: Omit<SavedTitle, "savedAt">;
}

/**
 * Poster card: image first, metadata underneath.
 *
 * Deliberately quiet — one hairline border, one small badge, a 2px lift on
 * hover. Title and meta live outside the artwork so the poster is never
 * covered by text.
 */
export function MediaCard({
  href,
  title,
  posterUrl,
  seed = 0,
  year,
  quality,
  language,
  genre,
  episodeCount,
  type = "movie",
  featured = false,
  rating,
  watchItem,
}: MediaCardProps) {
  const meta = [
    year ? String(year) : null,
    language,
    typeof episodeCount === "number" && episodeCount > 0 ? `${episodeCount} EP` : null,
    genre ? genre.split(",")[0].trim() : null,
  ].filter(Boolean) as string[];

  return (
    <div className="group relative">
    <a
      href={href}
      className="block rounded-card outline-none focus-visible:ring-2 focus-visible:ring-crimson-500"
    >
      <div className="relative aspect-[2/3] overflow-hidden rounded-card border border-line bg-ink-850 transition-[transform,border-color,box-shadow] duration-200 ease-soft group-hover:-translate-y-0.5 group-hover:border-line-strong group-hover:shadow-lift">
        <PosterImage
          src={posterUrl}
          alt={title}
          seed={seed}
          className="h-full w-full object-cover transition-transform duration-500 ease-soft group-hover:scale-[1.03]"
        />

        {/* Badges */}
        <div className="pointer-events-none absolute inset-x-2 top-2 flex items-start justify-between gap-1">
          <div className="flex flex-col items-start gap-1">
            {type === "series" && (
              <span className="rounded bg-black/70 px-1.5 py-[2px] text-[10px] font-bold uppercase tracking-[0.08em] text-white/90 backdrop-blur-sm">
                Series
              </span>
            )}
            {featured && (
              <span className="flex items-center gap-1 rounded bg-black/70 px-1.5 py-[2px] text-[10px] font-bold uppercase tracking-[0.08em] text-neutral-200 backdrop-blur-sm">
                <Star className="h-2.5 w-2.5 fill-current" /> Top
              </span>
            )}
          </div>
          <div className="flex flex-col items-end gap-1">
            {quality && (
              <span className="rounded bg-black/70 px-1.5 py-[2px] text-[10px] font-semibold text-white/90 backdrop-blur-sm">
                {quality}
              </span>
            )}
            {typeof rating === "number" && rating > 0 && (
              <span className="flex items-center gap-1 rounded bg-black/70 px-1.5 py-[2px] text-[10px] font-semibold tabular-nums text-amber-300 backdrop-blur-sm">
                <Star className="h-2.5 w-2.5 fill-current" />
                {rating.toFixed(1)}
              </span>
            )}
          </div>
        </div>

        {/* Hover play affordance (pointer devices only) */}
        <span className="pointer-events-none absolute inset-0 hidden items-center justify-center bg-black/25 opacity-0 transition-opacity duration-200 group-hover:opacity-100 lg:flex">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/95 text-ink-950 shadow-lift">
            <Play className="ml-[1px] h-4 w-4 fill-current" />
          </span>
        </span>
      </div>

      <div className="mt-2">
        <p className="line-clamp-2 text-[13px] font-medium leading-snug text-neutral-100 transition-colors group-hover:text-white">
          {title}
        </p>
        {meta.length > 0 && (
          <p className="mt-1 flex flex-wrap items-center gap-x-1.5 text-[11px] text-neutral-500">
            {meta.map((item, index) => (
              <span key={`${item}-${index}`} className="flex items-center gap-1.5">
                {index > 0 && <span aria-hidden className="text-neutral-700">·</span>}
                <span className={index === 0 ? "tabular-nums" : undefined}>{item}</span>
              </span>
            ))}
          </p>
        )}
      </div>
    </a>
    {watchItem && <WatchlistButton item={watchItem} />}
    </div>
  );
}
