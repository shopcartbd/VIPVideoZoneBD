"use client";

import { useState } from "react";
import { fallbackPoster, isSafeHttpUrl } from "@/lib/utils";

interface PosterImageProps {
  src?: string | null;
  alt: string;
  seed?: number;
  className?: string;
  loading?: "eager" | "lazy";
}

/** Handles missing or broken external poster URLs with a generated cinematic fallback. */
export function PosterImage({
  src,
  alt,
  seed = 0,
  className = "",
  loading = "lazy",
}: PosterImageProps) {
  const [failed, setFailed] = useState(false);
  const safeSrc = !failed && isSafeHttpUrl(src) ? src : fallbackPoster(alt, seed);

  return (
    // Poster URLs are admin-entered external links, so next/image remote
    // allowlists cannot cover them; ESLint's @next/next/no-img-element is
    // intentionally disabled for this dynamic external-image case.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={safeSrc}
      alt={alt}
      loading={loading}
      decoding="async"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
