import { fallbackPoster } from "./utils";
import type {
  Category,
  Episode,
  HomeData,
  MovieWithCategory,
  Season,
  Series,
} from "./types";

/**
 * Sample catalog shown ONLY when Supabase is not configured yet or the
 * database contains no published content. Replace by running the migration,
 * adding content as admin, and setting your .env.local keys.
 */
const now = "2026-01-01T00:00:00.000Z";

export const demoCategories: Category[] = [
  { id: "c-action", name: "Action", slug: "action" },
  { id: "c-thriller", name: "Thriller", slug: "thriller" },
  { id: "c-drama", name: "Drama", slug: "drama" },
  { id: "c-comedy", name: "Comedy", slug: "comedy" },
  { id: "c-sci-fi", name: "Sci-Fi", slug: "sci-fi" },
  { id: "c-bangla", name: "Bangla", slug: "bangla" },
  { id: "c-romance", name: "Romance", slug: "romance" },
  { id: "c-crime", name: "Crime", slug: "crime" },
];

const demoVideo = "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";
const demoDownload = "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";

const movieSeeds: Array<{
  slug: string;
  title: string;
  category: string;
  genre: string;
  language: string;
  year: number;
  quality: string;
  fileSize: string;
  description: string;
  featured?: boolean;
}> = [
  {
    slug: "shadows-of-dhaka",
    title: "Shadows of Dhaka",
    category: "thriller",
    genre: "Thriller, Crime",
    language: "Bangla",
    year: 2026,
    quality: "4K UHD",
    fileSize: "2.4 GB",
    description:
      "When a missing case file resurfaces in the old quarters of Dhaka, a determined investigator follows a trail of silence through the city's rain-soaked streets. A gripping tale of loyalty, secrets and the price of truth.",
    featured: true,
  },
  {
    slug: "the-golden-horizon",
    title: "The Golden Horizon",
    category: "drama",
    genre: "Drama, Romance",
    language: "English",
    year: 2025,
    quality: "1080p HD",
    fileSize: "1.6 GB",
    description:
      "Two strangers cross paths on a night train to the coast and discover that the most important journeys are the ones that change who we are.",
    featured: true,
  },
  {
    slug: "red-signal",
    title: "Red Signal",
    category: "action",
    genre: "Action, Thriller",
    language: "Hindi",
    year: 2026,
    quality: "4K UHD",
    fileSize: "3.1 GB",
    description:
      "A rogue signal hijacks the city's transit grid, leaving one emergency responder minutes to stop a chain reaction that could darken the entire metropolis.",
    featured: true,
  },
  {
    slug: "monsoon-letters",
    title: "Monsoon Letters",
    category: "bangla",
    genre: "Drama, Romance",
    language: "Bangla",
    year: 2025,
    quality: "1080p HD",
    fileSize: "1.2 GB",
    description:
      "A bundle of unsent letters found in an auction house reconnects two families separated by three decades of monsoon seasons.",
    featured: true,
  },
  {
    slug: "orbit-nine",
    title: "Orbit Nine",
    category: "sci-fi",
    genre: "Sci-Fi, Adventure",
    language: "English",
    year: 2026,
    quality: "4K UHD",
    fileSize: "4.2 GB",
    description:
      "Aboard a decaying research station orbiting a silent planet, the crew receives a transmission that should be impossible.",
  },
  {
    slug: "midnight-bazaar",
    title: "Midnight Bazaar",
    category: "comedy",
    genre: "Comedy, Drama",
    language: "Bangla",
    year: 2024,
    quality: "720p HD",
    fileSize: "890 MB",
    description:
      "Three friends open a pop-up night market to save their neighborhood from a demolition order, with hilariously chaotic results.",
  },
  {
    slug: "the-last-witness",
    title: "The Last Witness",
    category: "crime",
    genre: "Crime, Thriller",
    language: "English",
    year: 2025,
    quality: "1080p HD",
    fileSize: "1.9 GB",
    description:
      "The only eyewitness to a high-profile disappearance has one condition: she will only speak on live television.",
  },
  {
    slug: "dunes-of-silver",
    title: "Dunes of Silver",
    category: "action",
    genre: "Action, Adventure",
    language: "Hindi",
    year: 2024,
    quality: "1080p HD",
    fileSize: "2.1 GB",
    description:
      "A cartographer and a desert guide race across shifting dunes to reach a lost city before a rival expedition does.",
  },
  {
    slug: "quiet-harbour",
    title: "Quiet Harbour",
    category: "romance",
    genre: "Romance, Drama",
    language: "English",
    year: 2025,
    quality: "1080p HD",
    fileSize: "1.4 GB",
    description:
      "In a fishing town where everyone knows everyone, a returning chef and a boat builder slowly rebuild what the sea took away.",
  },
  {
    slug: "northbound",
    title: "Northbound",
    category: "thriller",
    genre: "Thriller, Mystery",
    language: "Bangla",
    year: 2026,
    quality: "4K UHD",
    fileSize: "2.7 GB",
    description:
      "A journalist boards the last train north and realizes every passenger is carrying the same secret.",
  },
  {
    slug: "paper-kingdom",
    title: "Paper Kingdom",
    category: "drama",
    genre: "Drama, Family",
    language: "Bangla",
    year: 2024,
    quality: "720p HD",
    fileSize: "760 MB",
    description:
      "A master kite maker teaches his granddaughter that the strongest threads are the ones we weave together.",
  },
  {
    slug: "zero-hour-protocol",
    title: "Zero Hour Protocol",
    category: "sci-fi",
    genre: "Sci-Fi, Action",
    language: "English",
    year: 2026,
    quality: "4K UHD",
    fileSize: "3.8 GB",
    description:
      "With sixty seconds before an orbital array fires, a disgraced engineer must choose between the mission and the people she loves.",
  },
];

export const demoMovies: MovieWithCategory[] = movieSeeds.map((seed, index) => {
  const category = demoCategories.find((c) => c.slug === seed.category) ?? null;
  return {
    id: `demo-movie-${index + 1}`,
    title: seed.title,
    slug: seed.slug,
    description: seed.description,
    poster_url: fallbackPoster(seed.title, index),
    backdrop_url: fallbackPoster(seed.title, index),
    category_id: category?.id ?? null,
    language: seed.language,
    genre: seed.genre,
    release_year: seed.year,
    quality: seed.quality,
    file_size: seed.fileSize,
    external_video_url: demoVideo,
    external_download_url: demoDownload,
    status: "published",
    featured: Boolean(seed.featured),
    created_at: now,
    updated_at: now,
    category,
  };
});

const seriesSeeds: Array<{
  slug: string;
  title: string;
  description: string;
  genre: string;
  language: string;
  year: number;
  seasons: number[];
}> = [
  {
    slug: "the-chronicles-of-river-city",
    title: "The Chronicles of River City",
    description:
      "A sweeping crime drama following three generations of a family tied to the river port, where every alliance comes with a debt.",
    genre: "Crime, Drama",
    language: "Bangla",
    year: 2026,
    seasons: [1, 2],
  },
  {
    slug: "beyond-the-static",
    title: "Beyond the Static",
    description:
      "A late-night radio host begins receiving broadcasts from a future that keeps rewriting itself.",
    genre: "Sci-Fi, Mystery",
    language: "English",
    year: 2025,
    seasons: [1],
  },
  {
    slug: "kitchen-confessions",
    title: "Kitchen Confessions",
    description:
      "Warm, funny stories from a bustling family restaurant where every dish carries a memory.",
    genre: "Comedy, Drama",
    language: "Bangla",
    year: 2024,
    seasons: [1],
  },
];

export const demoSeries: (Series & {
  seasons: (Season & { episodes: Episode[] })[];
  episodeCount: number;
})[] = seriesSeeds.map((seed, sIndex) => {
  const seasons: (Season & { episodes: Episode[] })[] = seed.seasons.map((seasonNumber) => {
    const seasonId = `demo-season-${sIndex}-${seasonNumber}`;
    const episodes: Episode[] = Array.from({ length: 4 }, (_, eIndex) => {
      const num = eIndex + 1;
      return {
        id: `${seasonId}-ep-${num}`,
        series_id: `demo-series-${sIndex + 1}`,
        season_id: seasonId,
        episode_number: num,
        title: [
          "The Beginning",
          "Crossing Lines",
          "What Remains",
          "A New Dawn",
        ][eIndex],
        description: `Episode ${num} of ${seed.title}: loyalties are tested and a new clue changes everything.`,
        thumbnail_url: fallbackPoster(`${seed.title} - Episode ${num}`, sIndex * 4 + eIndex + 2),
        duration: `${42 + eIndex * 3} min`,
        external_video_url: demoVideo,
        external_download_url: demoDownload,
        status: "published",
        created_at: now,
      };
    });
    return {
      id: seasonId,
      series_id: `demo-series-${sIndex + 1}`,
      season_number: seasonNumber,
      title: `Season ${seasonNumber}`,
      episodes,
    };
  });
  return {
    id: `demo-series-${sIndex + 1}`,
    title: seed.title,
    slug: seed.slug,
    description: seed.description,
    poster_url: fallbackPoster(seed.title, sIndex + 3),
    language: seed.language,
    genre: seed.genre,
    release_year: seed.year,
    status: "published",
    created_at: now,
    seasons,
    episodeCount: seasons.reduce((sum, season) => sum + season.episodes.length, 0),
  };
});

export const demoHomeData: HomeData = {
  categories: demoCategories,
  featured: demoMovies.filter((movie) => movie.featured),
  latestMovies: demoMovies,
  trendingMovies: [...demoMovies]
    .sort((a, b) => (b.release_year ?? 0) - (a.release_year ?? 0))
    .slice(0, 8),
  popularSeries: demoSeries.map(({ seasons, ...series }) => ({
    ...series,
    episodeCount: seasons.reduce((sum, s) => sum + s.episodes.length, 0),
  })),
  advertisements: [],
  settings: {
    site_name: "VIPVideoZoneBD",
    contact_email: "support@vipvideozonebd.com",
  },
  isDemo: true,
};
