"use client";

import { getSupabaseClient } from "./supabase/client";
import type { Database } from "./supabase/database.types";

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];

/**
 * Client-side auth helpers for the STATIC deployment.
 *
 * The real security boundary is Postgres Row Level Security: every write is
 * checked by `public.is_admin()` inside the database, so a forged UI cannot
 * change content. These helpers only decide what the interface shows.
 */

export async function getCurrentUser() {
  const supabase = getSupabaseClient();
  if (!supabase) return null;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

export async function getCurrentProfile(): Promise<Profile | null> {
  const supabase = getSupabaseClient();
  if (!supabase) return null;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();
  if (error) return null;
  return data;
}

export async function isCurrentUserAdmin(): Promise<boolean> {
  const profile = await getCurrentProfile();
  return profile?.role === "admin";
}

/** Throws (and signs out) when the visitor is not an administrator. */
export async function requireAdmin(): Promise<Profile> {
  const profile = await getCurrentProfile();
  if (!profile || profile.role !== "admin") {
    const supabase = getSupabaseClient();
    await supabase?.auth.signOut();
    throw new Error("Administrator access required.");
  }
  return profile;
}

export async function signOut(): Promise<void> {
  const supabase = getSupabaseClient();
  await supabase?.auth.signOut();
}
