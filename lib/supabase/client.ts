"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

let browserClient: SupabaseClient<Database> | null = null;

/**
 * Single Supabase client for the browser (static deployment).
 *
 * The public anon key is safe to ship: every read/write is enforced by
 * Row Level Security inside Postgres. The service_role key must NEVER be
 * used in this app — it is not referenced anywhere in client code.
 */
export function createClient(): SupabaseClient<Database> {
  if (!browserClient) {
    browserClient = createBrowserClient<Database>(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
  }
  return browserClient;
}

/** Returns the client, or null when Supabase env vars are not configured. */
export function getSupabaseClient(): SupabaseClient<Database> | null {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return null;
  }
  if (process.env.NEXT_PUBLIC_SUPABASE_URL.includes("placeholder")) return null;
  return createClient();
}

export const isSupabaseConfigured = (): boolean => getSupabaseClient() !== null;
