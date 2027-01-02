"use client";

import { useActionState } from "react";
import { Save } from "lucide-react";
import { saveDownloadSettingsAction, type ActionResult } from "@/lib/admin-actions";
import type { AdminSettings } from "@/lib/admin-data";
import { Banner, Field, fieldClass, labelClass } from "@/components/admin-ui";

export function DownloadSettingsForm({ settings }: { settings: AdminSettings }) {
  const [state, formAction, pending] = useActionState<ActionResult, FormData>(
    saveDownloadSettingsAction,
    {}
  );

  return (
    <form action={formAction} className="space-y-5">
      {state.error && <Banner tone="error" message={state.error} />}
      {state.success && <Banner tone="success" message={state.success} />}

      <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-white/10 bg-ink-950 p-4">
        <input
          type="checkbox"
          name="download_ad_enabled"
          defaultChecked={settings.downloadAdEnabled}
          className="h-5 w-5 rounded accent-crimson-500"
        />
        <span>
          <span className="block text-sm font-semibold text-white">Enable download ad / interstitial</span>
          <span className="block text-xs text-neutral-500">
            Show the dedicated download interstitial page with an ad and a countdown before the external download link becomes available. If no active ad exists for the Download Interstitial slot, downloads open instantly.
          </span>
        </span>
      </label>

      <Field label="Countdown duration (seconds)" hint="Between 0 and 60 seconds. Default 10; 0 skips the countdown.">
        <input
          type="number"
          name="download_ad_countdown"
          min={0}
          max={60}
          required
          defaultValue={settings.downloadCountdown}
          className={fieldClass + " max-w-xs"}
        />
      </Field>

      <Field
        label="Sponsor link (first download click)"
        hint="Opened in a new tab when a visitor presses Download; after coming back, the second click opens the real file. Leave empty to remove the step."
      >
        <input
          type="url"
          name="download_ad_link"
          placeholder="https://example.com/direct-link"
          defaultValue={settings.downloadAdLink}
          className={fieldClass}
        />
      </Field>

      <p className={labelClass + " font-normal normal-case tracking-normal text-neutral-500"}>
        The download interstitial ad uses the &ldquo;Download Interstitial&rdquo; placement
        from the Advertisements page. The sponsor link above is an Adsterra
        direct link / smartlink and is independent of that placement.
      </p>

      <button type="submit" disabled={pending} className="btn-primary">
        <Save className="h-4 w-4" /> {pending ? "Saving..." : "Save Settings"}
      </button>
    </form>
  );
}
