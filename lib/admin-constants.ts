/** Shared constants for the admin panel and public ad/download rendering. */

export const AD_PLACEMENTS = [
  { value: "home_top", label: "Homepage Top" },
  { value: "home_mid", label: "Between Content (Homepage)" },
  { value: "title_page", label: "Title Page (TMDB movie/series)" },
  { value: "movie_page", label: "Movie Page (catalog)" },
  { value: "series_page", label: "Series Page" },
  { value: "player_page", label: "Player Page" },
  { value: "download_interstitial", label: "Download Interstitial" },
  { value: "footer", label: "Footer" },
] as const;

export type AdPlacement = (typeof AD_PLACEMENTS)[number]["value"];

export const AD_TYPES = [
  { value: "banner", label: "Banner" },
  { value: "popup", label: "Popup" },
  { value: "sidebar", label: "Sidebar" },
  { value: "instream", label: "In-Stream" },
  { value: "custom", label: "Custom / Adsterra Code" },
] as const;

export const CONTENT_STATUSES = ["published", "draft", "archived"] as const;
export type AdminContentStatus = (typeof CONTENT_STATUSES)[number];

/** Keys stored in the publicly-readable `site_settings` table. */
export const DOWNLOAD_AD_ENABLED_KEY = "download_ad_enabled";
export const DOWNLOAD_AD_COUNTDOWN_KEY = "download_ad_countdown";
/** Default delivery-delay for the download interstitial (seconds). */
export const DEFAULT_DOWNLOAD_COUNTDOWN = 10;

export function getPlacementLabel(value: string): string {
  return AD_PLACEMENTS.find((item) => item.value === value)?.label ?? value;
}
