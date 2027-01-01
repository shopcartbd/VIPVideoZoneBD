"use client";

import { getSupabaseClient } from "./supabase/client";
import type { Advertisement } from "./types";

/**
 * Active advertisements for the public site.
 * Static deployment → queried in the browser; RLS exposes only active ads.
 *
 * The footer and the page body both ask for this within milliseconds of each
 * other, so results are cached for a short window and the in-flight promise is
 * shared — one request instead of two on every page view.
 */
const CACHE_TTL_MS = 60_000;
let cache: { at: number; promise: Promise<Advertisement[]> } | null = null;

export async function getActiveAdvertisements(): Promise<Advertisement[]> {
  // Ads are off until NEXT_PUBLIC_ADS_ENABLED=true (Adsterra comes later);
  // skip the query entirely so pages make zero ad-related requests.
  if (process.env.NEXT_PUBLIC_ADS_ENABLED !== "true") return [];
  const now = Date.now();
  if (cache && now - cache.at < CACHE_TTL_MS) return cache.promise;
  const promise = queryActiveAdvertisements();
  cache = { at: now, promise };
  promise.catch(() => {
    cache = null;
  });
  return promise;
}

async function queryActiveAdvertisements(): Promise<Advertisement[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];
  try {
    const { data, error } = await supabase
      .from("advertisements")
      .select("*")
      .eq("is_active", true)
      .order("display_order", { ascending: true });
    if (error) return [];
    return (data ?? []) as Advertisement[];
  } catch {
    return [];
  }
}
