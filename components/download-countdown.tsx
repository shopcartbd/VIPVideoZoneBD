"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Download, Timer } from "lucide-react";

interface DownloadCountdownProps {
  seconds: number;
  downloadUrl: string;
  title: string;
}

/**
 * Genuine, visible countdown for the download interstitial.
 *
 * The timer is driven by wall-clock time (not by a decrementing counter that a
 * background tab could stall), so it always reflects real elapsed seconds. The
 * "Continue to Download" action only exists once the countdown has finished —
 * no hidden link, no fake ad impressions, no forced clicks.
 */
export function DownloadCountdown({ seconds, downloadUrl, title }: DownloadCountdownProps) {
  const [remaining, setRemaining] = useState(seconds);

  useEffect(() => {
    const startedAt = Date.now();
    const totalMs = Math.max(0, seconds) * 1000;

    const tick = () => {
      const elapsed = Date.now() - startedAt;
      const left = Math.max(0, Math.ceil((totalMs - elapsed) / 1000));
      setRemaining(left);
      if (left <= 0) window.clearInterval(timer);
    };

    setRemaining(seconds);
    if (seconds <= 0) return;
    const timer = window.setInterval(tick, 250);
    return () => window.clearInterval(timer);
  }, [seconds]);

  const done = remaining <= 0;
  const progress = seconds > 0 ? Math.min(100, ((seconds - remaining) / seconds) * 100) : 100;

  return (
    <div className="rounded-card border border-white/10 bg-ink-950 p-5 sm:p-6">
      {done ? (
        <div className="animate-fade-in">
          <p className="flex items-center gap-2 font-display text-sm font-bold text-emerald-300">
            <CheckCircle2 className="h-4 w-4" /> Your link is ready
          </p>
          <p className="mt-1 text-xs text-neutral-400">
            The file is hosted on an external provider and opens in a new tab.
          </p>
          <a
            href={downloadUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-gold mt-4 w-full justify-center text-sm"
            aria-label={`Continue to download ${title}`}
          >
            <Download className="h-4 w-4" /> Continue to Download
          </a>
        </div>
      ) : (
        <div>
          <div className="flex items-center justify-between gap-3">
            <p className="flex items-center gap-2 text-sm font-semibold text-neutral-200">
              <Timer className="h-4 w-4 text-gold-400" /> Preparing your download…
            </p>
            <span
              className="font-display text-2xl font-semibold tabular-nums text-neutral-200"
              role="timer"
              aria-live="off"
              aria-label={`${remaining} seconds remaining`}
            >
              {remaining}s
            </span>
          </div>

          <div
            className="mt-3 h-2 overflow-hidden rounded-full bg-white/10"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={seconds}
            aria-valuenow={seconds - remaining}
            aria-label="Download countdown progress"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-crimson-500 to-gold-400 transition-[width] duration-300 ease-linear"
              style={{ width: `${progress}%` }}
            />
          </div>

          <p className="mt-3 text-xs text-neutral-500" aria-live="polite">
            Please wait {remaining} {remaining === 1 ? "second" : "seconds"} — the download
            button will appear automatically.
          </p>

          <button type="button" disabled className="btn-gold mt-4 w-full justify-center text-sm opacity-50">
            <Download className="h-4 w-4" /> Continue to Download
          </button>
        </div>
      )}
    </div>
  );
}
