import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@supabase/supabase-js";
import {
  getNewReleases,
  getTrendingTitles,
  isTmdbConfigured,
  searchTmdb,
  tmdbLanguageName,
  tmdbPosterUrl,
  type TmdbTitle,
} from "@/lib/tmdb";

/**
 * Admin-only TMDB feed for the import screen.
 *
 * The TMDB token stays server-side; the browser only receives normalized
 * title metadata. Callers must send their Supabase access token as a Bearer
 * header — we verify the user and require profiles.role = 'admin' before
 * returning anything. (Catalog writes still happen client-side under RLS.)
 */
export const dynamic = "force-dynamic";

async function requireAdmin(request: NextRequest): Promise<boolean> {
  const authHeader = request.headers.get("authorization") ?? "";
  const accessToken = authHeader.replace(/^Bearer\s+/i, "").trim();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!accessToken || !url || !anonKey) return false;

  const supabase = createClient(url, anonKey, {
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser(accessToken);
  if (error || !user) return false;

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();
  return profile?.role === "admin";
}

function serialize(title: TmdbTitle) {
  return {
    tmdbId: title.id,
    mediaType: title.mediaType,
    title: title.title,
    overview: title.overview,
    posterUrl: tmdbPosterUrl(title.posterPath),
    backdropUrl: title.backdropPath
      ? `https://image.tmdb.org/t/p/w1280${title.backdropPath}`
      : null,
    year: title.year,
    rating: title.rating,
    genres: title.genres,
    language: tmdbLanguageName(title.originalLanguage),
  };
}

export async function GET(request: NextRequest) {
  if (!(await requireAdmin(request))) {
    return NextResponse.json({ error: "Administrator access required." }, { status: 401 });
  }
  if (!isTmdbConfigured()) {
    return NextResponse.json(
      { error: "TMDB is not configured on the server (TMDB_READ_ACCESS_TOKEN missing).", titles: [] },
      { status: 200 }
    );
  }

  const mode = request.nextUrl.searchParams.get("mode") ?? "trending";
  const query = (request.nextUrl.searchParams.get("q") ?? "").trim();

  let titles: TmdbTitle[] = [];
  if (mode === "search") {
    if (query) titles = await searchTmdb(query);
  } else if (mode === "new") {
    titles = await getNewReleases();
  } else {
    titles = await getTrendingTitles();
  }

  return NextResponse.json({ titles: titles.map(serialize) });
}
