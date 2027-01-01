import { NextResponse, type NextRequest } from "next/server";
import { searchTmdb } from "@/lib/tmdb";
import { tmdbLanguageName, tmdbPosterUrl } from "@/lib/tmdb-shared";

/**
 * Instant search suggestions for the header. TMDB token stays server-side;
 * responses are cacheable and the client debounces + aborts stale requests.
 */
export async function GET(request: NextRequest) {
  const query = (request.nextUrl.searchParams.get("q") ?? "").trim().slice(0, 80);
  if (query.length < 2) return NextResponse.json({ results: [] });
  const titles = await searchTmdb(query);
  return NextResponse.json(
    {
      results: titles.slice(0, 7).map((title) => ({
        key: `${title.mediaType}-${title.id}`,
        href: `/title/${title.mediaType}/${title.id}/`,
        title: title.title,
        year: title.year,
        rating: title.rating,
        language: tmdbLanguageName(title.originalLanguage),
        type: title.mediaType === "tv" ? "Series" : "Movie",
        posterUrl: tmdbPosterUrl(title.posterPath, "w342"),
      })),
    },
    { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } }
  );
}
