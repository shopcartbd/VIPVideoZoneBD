"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

let browserClient: SupabaseClient<Database> | null = null;

/**
 * Abort Supabase requests that take too long.
 *
 * The whole site is static; every read goes straight from the browser to
 * Supabase. On a flaky mobile connection (or when a network blocks
 * *.supabase.co) the request can hang for a very long time and the UI would
 * stay stuck on "Loading…" forever. Aborting turns that into a normal error,
 * and the page then shows its empty/error state instead of spinning forever.
 */
const REQUEST_TIMEOUT_MS = 8000;

function fetchWithTimeout(
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  return fetch(input, { ...init, signal: controller.signal }).finally(() =>
    clearTimeout(timer)
  );
}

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
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { global: { fetch: fetchWithTimeout } }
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
