import Link from "next/link";
import { ArrowLeft, Download, ShieldCheck, TriangleAlert } from "lucide-react";
import { AdSlot } from "./ad-slot";
import { DownloadCountdown } from "./download-countdown";
import { DownloadLinkSteps } from "./download-link";
import type { Advertisement } from "@/lib/types";
import { isSafeHttpUrl } from "@/lib/utils";

export interface DownloadGateProps {
  /** e.g. "Movie" / "Episode" */
  kind: string;
  title: string;
  subtitle?: string | null;
  poster?: string | null;
  meta?: { label: string; value: string }[];
  downloadUrl: string | null;
  downloadsEnabled: boolean;
  countdown: number;
  advertisements: Advertisement[];
  /** Sponsor link opened on the first download click. */
  adLink?: string | null;
  backHref: string;
  backLabel: string;
}

/**
 * Shared body for the dedicated download interstitial pages.
 *
 * The countdown only runs when the admin enabled the download ad AND an active
 * advertisement exists for the `download_interstitial` slot. If ads are off or
 * none is configured, the download link is offered immediately with no delay.
 */
export function DownloadGate({
  kind,
  title,
  subtitle,
  poster,
  meta = [],
  downloadUrl,
  downloadsEnabled,
  countdown,
  advertisements,
  adLink,
  backHref,
  backLabel,
}: DownloadGateProps) {
  const hasAd = advertisements.some(
    (ad) => ad.placement === "download_interstitial" && (ad.ad_code ?? "").trim().length > 0
  );
  const usableUrl = downloadUrl && isSafeHttpUrl(downloadUrl) ? downloadUrl : null;
  // Rule: countdown only when the admin enabled it AND a real ad exists.
  // No ad, or ads switched off → the download link is offered immediately.
  const gated = Boolean(usableUrl) && countdown > 0 && downloadsEnabled && hasAd;

  return (
    <div className="container-page py-10 sm:py-14">
      <div className="mx-auto max-w-2xl">
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-400 transition-colors hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to {backLabel}
        </Link>

        <div className="mt-4 animate-slide-up overflow-hidden rounded-card border border-white/10 bg-ink-900 shadow-2xl shadow-black/40">
          <div className="border-b border-white/10 bg-gradient-to-r from-crimson-900/40 via-ink-900 to-ink-900 p-5 sm:p-6">
            <div className="flex items-start gap-4">
              {poster ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={poster}
                  alt=""
                  className="h-24 w-16 shrink-0 rounded-lg border border-white/10 object-cover"
                  loading="lazy"
                />
              ) : (
                <span className="flex h-24 w-16 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5">
                  <Download className="h-6 w-6 text-gold-400" />
                </span>
              )}
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-gold-400">
                  {kind} download
                </p>
                <h1 className="mt-1 truncate font-display text-xl font-semibold text-white sm:text-2xl">
                  {title}
                </h1>
                {subtitle && <p className="mt-1 truncate text-sm text-neutral-400">{subtitle}</p>}
                {meta.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {meta.map((item) => (
                      <span
                        key={item.label}
                        className="rounded border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] text-neutral-300"
                      >
                        {item.value}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-5 p-5 sm:p-6">
            {!usableUrl ? (
              <div className="rounded-card border border-crimson-500/30 bg-crimson-600/10 p-5 text-sm text-crimson-100">
                <p className="flex items-center gap-2 font-bold text-crimson-200">
                  <TriangleAlert className="h-4 w-4" /> Download unavailable
                </p>
                <p className="mt-1.5 text-xs leading-relaxed">
                  No external download link is configured for this {kind.toLowerCase()} yet.
                  Please check back later.
                </p>
              </div>
            ) : gated ? (
              <DownloadCountdown
                seconds={countdown}
                downloadUrl={usableUrl}
                title={title}
                adLink={adLink}
              />
            ) : (
              <div className="rounded-card border border-white/10 bg-ink-950 p-5">
                <p className="text-sm font-semibold text-white">Your download link is ready</p>
                <p className="mt-1 text-xs text-neutral-400">
                  The file is hosted on an external provider and opens in a new tab.
                </p>
                <div className="mt-4">
                  <DownloadLinkSteps downloadUrl={usableUrl} adLink={adLink} title={title} />
                </div>
              </div>
            )}

            <AdSlot advertisements={advertisements} placement="download_interstitial" />

            <p className="flex items-start gap-1.5 text-[11px] leading-relaxed text-neutral-500">
              <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-600" />
              VIPVideoZoneBD never stores video files. Downloads are served directly by an
              authorized external host, and the file only opens after your own click on
              Download now — nothing is auto-downloaded or auto-clicked.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
