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
/** Sponsor direct link opened on the first download click. */
export const DOWNLOAD_AD_LINK_KEY = "download_ad_link";
/** Default delivery-delay for the download interstitial (seconds). */
export const DEFAULT_DOWNLOAD_COUNTDOWN = 10;
/**
 * Fallback sponsor link (Adsterra direct link / smartlink). Used when the
 * `download_ad_link` setting is missing; set the setting to an empty string to
 * turn the sponsor step off without a redeploy.
 */
export const DEFAULT_DOWNLOAD_AD_LINK =
  "https://full-measure.org/4/3c4ec3bb52df70567b9d900f715496ba";

export function getPlacementLabel(value: string): string {
  return AD_PLACEMENTS.find((item) => item.value === value)?.label ?? value;
}
