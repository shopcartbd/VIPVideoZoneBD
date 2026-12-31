import type {
  Advertisement,
  Category,
  Episode,
  Movie,
  Season,
  Series,
  SiteSetting,
} from "./supabase/database.types";

export type {
  Advertisement,
  Category,
  Episode,
  Movie,
  Season,
  Series,
  SiteSetting,
};

export type MovieWithCategory = Movie & { category?: Category | null };

export interface SeriesWithSeasons extends Series {
  seasons: (Season & { episodes: Episode[] })[];
  episodeCount: number;
}

export interface HomeData {
  categories: Category[];
  featured: MovieWithCategory[];
  latestMovies: MovieWithCategory[];
  trendingMovies: MovieWithCategory[];
  popularSeries: (Series & { episodeCount: number })[];
  advertisements: Advertisement[];
  settings: Record<string, string>;
  isDemo: boolean;
}
