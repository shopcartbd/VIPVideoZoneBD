"use client";

import { getSupabaseClient } from "./supabase/client";
import {
  DEFAULT_DOWNLOAD_AD_LINK,
  DEFAULT_DOWNLOAD_COUNTDOWN,
  DOWNLOAD_AD_COUNTDOWN_KEY,
  DOWNLOAD_AD_ENABLED_KEY,
  DOWNLOAD_AD_LINK_KEY,
} from "./admin-constants";
import { isSafeHttpUrl } from "./utils";

export interface PublicDownloadSettings {
  adEnabled: boolean;
  countdown: number;
  /** Sponsor direct link for the first download click ("" = no sponsor step). */
  adLink: string;
}

export async function getPublicDownloadSettings(): Promise<PublicDownloadSettings> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return { adEnabled: false, countdown: DEFAULT_DOWNLOAD_COUNTDOWN, adLink: DEFAULT_DOWNLOAD_AD_LINK };
  }
  try {
    const { data } = await supabase
      .from("site_settings")
      .select("setting_key, setting_value")
      .in("setting_key", [
        DOWNLOAD_AD_ENABLED_KEY,
        DOWNLOAD_AD_COUNTDOWN_KEY,
        DOWNLOAD_AD_LINK_KEY,
      ]);
    const map = new Map((data ?? []).map((row) => [row.setting_key, row.setting_value]));
    const rawCountdown = (map.get(DOWNLOAD_AD_COUNTDOWN_KEY) ?? "").trim();
    // Missing setting → built-in sponsor link; explicitly empty → no sponsor step.
    const rawLink = map.get(DOWNLOAD_AD_LINK_KEY);
    const adLink =
      rawLink === undefined || rawLink === null
        ? DEFAULT_DOWNLOAD_AD_LINK
        : isSafeHttpUrl(rawLink.trim())
          ? rawLink.trim()
          : "";
    const countdown = rawCountdown === "" ? NaN : Number(rawCountdown);
    return {
      adEnabled: map.get(DOWNLOAD_AD_ENABLED_KEY) === "true",
      countdown:
        Number.isFinite(countdown) && countdown >= 0
          ? Math.floor(countdown)
          : DEFAULT_DOWNLOAD_COUNTDOWN,
      adLink,
    };
  } catch {
    return { adEnabled: false, countdown: DEFAULT_DOWNLOAD_COUNTDOWN, adLink: DEFAULT_DOWNLOAD_AD_LINK };
  }
}
