import type { MetadataRoute } from "next";
import { getTrendingTitles } from "@/lib/tmdb";

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://vip-video-zone-bd.vercel.app").replace(
  /\/$/,
  ""
);

export const revalidate = 86400;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${siteUrl}/`, changeFrequency: "daily", priority: 1 },
    { url: `${siteUrl}/search/`, changeFrequency: "weekly", priority: 0.6 },
    { url: `${siteUrl}/browse/trending/`, changeFrequency: "daily", priority: 0.9 },
    { url: `${siteUrl}/browse/movies/`, changeFrequency: "daily", priority: 0.9 },
    { url: `${siteUrl}/browse/series/`, changeFrequency: "daily", priority: 0.9 },
    { url: `${siteUrl}/browse/bangla/`, changeFrequency: "daily", priority: 0.8 },
    { url: `${siteUrl}/browse/hindi/`, changeFrequency: "daily", priority: 0.8 },
    { url: `${siteUrl}/browse/top-rated/`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${siteUrl}/romance/`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${siteUrl}/about/`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${siteUrl}/contact/`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${siteUrl}/privacy/`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${siteUrl}/terms/`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${siteUrl}/dmca/`, changeFrequency: "yearly", priority: 0.3 },
  ];

  const trending = await getTrendingTitles();
  const titleRoutes: MetadataRoute.Sitemap = trending.map((title) => ({
    url: `${siteUrl}/title/${title.mediaType}/${title.id}/`,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...titleRoutes];
}
