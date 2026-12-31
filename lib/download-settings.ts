"use client";

import { getSupabaseClient } from "./supabase/client";
import {
  DEFAULT_DOWNLOAD_COUNTDOWN,
  DOWNLOAD_AD_COUNTDOWN_KEY,
  DOWNLOAD_AD_ENABLED_KEY,
} from "./admin-constants";

export interface PublicDownloadSettings {
  adEnabled: boolean;
  countdown: number;
}

export async function getPublicDownloadSettings(): Promise<PublicDownloadSettings> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return { adEnabled: false, countdown: DEFAULT_DOWNLOAD_COUNTDOWN };
  }
  try {
    const { data } = await supabase
      .from("site_settings")
      .select("setting_key, setting_value")
      .in("setting_key", [DOWNLOAD_AD_ENABLED_KEY, DOWNLOAD_AD_COUNTDOWN_KEY]);
    const map = new Map((data ?? []).map((row) => [row.setting_key, row.setting_value]));
    const rawCountdown = (map.get(DOWNLOAD_AD_COUNTDOWN_KEY) ?? "").trim();
    const countdown = rawCountdown === "" ? NaN : Number(rawCountdown);
    return {
      adEnabled: map.get(DOWNLOAD_AD_ENABLED_KEY) === "true",
      countdown:
        Number.isFinite(countdown) && countdown >= 0
          ? Math.floor(countdown)
          : DEFAULT_DOWNLOAD_COUNTDOWN,
    };
  } catch {
    return { adEnabled: false, countdown: DEFAULT_DOWNLOAD_COUNTDOWN };
  }
}
