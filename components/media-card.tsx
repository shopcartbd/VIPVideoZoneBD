import { Play, Star, Tv } from "lucide-react";
import { PosterImage } from "./poster-image";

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
}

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
}: MediaCardProps) {
  return (
    <a
      href={href}
      className="group animate-slide-up block focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 rounded-xl"
    >
      <div className="relative aspect-[2/3] overflow-hidden rounded-xl border border-white/10 bg-ink-850 shadow-lg shadow-black/30 transition-all duration-300 group-hover:-translate-y-1.5 group-hover:border-gold-500/50 group-hover:shadow-gold">
        <PosterImage
          src={posterUrl}
          alt={title}
          seed={seed}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/20 to-transparent opacity-80 transition-opacity group-hover:opacity-95" />

        {/* Top badges */}
        <div className="absolute left-2 top-2 flex flex-wrap gap-1.5">
          {featured && (
            <span className="inline-flex items-center gap-1 rounded-md bg-gold-500 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-ink-950">
              <Star className="h-2.5 w-2.5 fill-current" /> Featured
            </span>
          )}
          {type === "series" && (
            <span className="inline-flex items-center gap-1 rounded-md bg-crimson-600/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
              <Tv className="h-2.5 w-2.5" /> Series
            </span>
          )}
          {quality && (
            <span className="rounded-md border border-white/20 bg-black/60 px-1.5 py-0.5 text-[10px] font-semibold text-gold-300 backdrop-blur">
              {quality}
            </span>
          )}
        </div>

        {/* Hover play button */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-all duration-300 group-hover:opacity-100">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-crimson-500/95 text-white shadow-glow transition-transform duration-300 group-hover:scale-110">
            <Play className="ml-0.5 h-5 w-5 fill-current" />
          </span>
        </div>

        {/* Bottom caption */}
        <div className="absolute inset-x-0 bottom-0 p-3">
          <p className="font-display line-clamp-2 text-sm font-bold text-white sm:text-base">
            {title}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-neutral-300">
            {year && <span>{year}</span>}
            {language && <span className="text-gold-300/90">{language}</span>}
            {typeof episodeCount === "number" && episodeCount > 0 && (
              <span>{episodeCount} Episodes</span>
            )}
            {genre && <span className="truncate text-neutral-400">{genre.split(",")[0]}</span>}
          </div>
        </div>
      </div>
    </a>
  );
}
