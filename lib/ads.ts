"use client";

import { getSupabaseClient } from "./supabase/client";
import type { Advertisement } from "./types";

/**
 * Active advertisements for the public site.
 * Static deployment → queried in the browser; RLS exposes only active ads.
 */
export async function getActiveAdvertisements(): Promise<Advertisement[]> {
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
