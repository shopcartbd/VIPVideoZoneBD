/**
 * Watchlist + recently-viewed, stored locally in the browser.
 * No account, no server round-trip — instant and private to the device.
 */
export interface SavedTitle {
  /** Stable key: `${mediaType}-${tmdbId}` or a catalog href. */
  key: string;
  href: string;
  title: string;
  posterUrl: string | null;
  year: number | null;
  rating: number | null;
  language: string | null;
  genre: string | null;
  type: "movie" | "series";
  savedAt: number;
}

const WATCHLIST_KEY = "vvz-watchlist-v1";
const RECENT_KEY = "vvz-recent-v1";
const MAX_RECENT = 18;
export const SAVED_TITLES_EVENT = "vvz-saved-titles-changed";

function read(key: string): SavedTitle[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(key);
    const parsed = raw ? (JSON.parse(raw) as SavedTitle[]) : [];
    return Array.isArray(parsed) ? parsed.filter((item) => item && item.key && item.href) : [];
  } catch {
    return [];
  }
}

function write(key: string, items: SavedTitle[]) {
  try {
    window.localStorage.setItem(key, JSON.stringify(items));
  } catch {
    /* storage full/blocked — feature degrades silently */
  }
  window.dispatchEvent(new CustomEvent(SAVED_TITLES_EVENT));
}

export function getWatchlist(): SavedTitle[] {
  return read(WATCHLIST_KEY);
}

export function isInWatchlist(key: string): boolean {
  return read(WATCHLIST_KEY).some((item) => item.key === key);
}

/** Returns the new saved state. */
export function toggleWatchlist(item: Omit<SavedTitle, "savedAt">): boolean {
  const items = read(WATCHLIST_KEY);
  const exists = items.some((entry) => entry.key === item.key);
  write(
    WATCHLIST_KEY,
    exists
      ? items.filter((entry) => entry.key !== item.key)
      : [{ ...item, savedAt: Date.now() }, ...items]
  );
  return !exists;
}

export function clearWatchlist() {
  write(WATCHLIST_KEY, []);
}

export function getRecentlyViewed(): SavedTitle[] {
  return read(RECENT_KEY);
}

export function recordRecentlyViewed(item: Omit<SavedTitle, "savedAt">) {
  const items = read(RECENT_KEY).filter((entry) => entry.key !== item.key);
  write(RECENT_KEY, [{ ...item, savedAt: Date.now() }, ...items].slice(0, MAX_RECENT));
}
