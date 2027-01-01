"use client";

import { useEffect, useState } from "react";
import { getActiveAdvertisements } from "@/lib/ads";
import type { Advertisement } from "@/lib/types";

interface AdSlotProps {
  placement: string;
  /** Rows already loaded by the caller (optional — the slot fetches otherwise). */
  advertisements?: Advertisement[];
  className?: string;
}

interface AdSize {
  /** `null` means "fill the slot width". */
  width: number | null;
  height: number;
}

/**
 * Fallback box sizes for snippets that do not declare their own dimensions.
 * Adsterra's `atOptions` snippets always include width/height, so this only
 * covers plain `<script src>` formats (social bar, popunder, native).
 */
const DEFAULT_SIZES: Record<string, AdSize> = {
  banner: { width: null, height: 250 },
  sidebar: { width: 160, height: 300 },
  popup: { width: null, height: 100 },
  instream: { width: null, height: 160 },
  custom: { width: null, height: 120 },
};

const FALLBACK_SIZE: AdSize = { width: null, height: 120 };

/** Adsterra snippets carry `'width' : 160, 'height' : 300` in `atOptions`. */
function readDimension(code: string, key: "width" | "height"): number | null {
  const match = new RegExp(`['"]?${key}['"]?\\s*:\\s*(\\d{2,4})`, "i").exec(code);
  if (!match) return null;
  const value = Number(match[1]);
  return Number.isFinite(value) && value > 0 ? value : null;
}

function sizeFor(ad: Advertisement): AdSize {
  const code = ad.ad_code ?? "";
  const width = readDimension(code, "width");
  const height = readDimension(code, "height");
  if (width && height) {
    // Clamp to something sane so a bad snippet cannot blow up the layout.
    return {
      width: Math.min(Math.max(width, 120), 970),
      height: Math.min(Math.max(height, 60), 600),
    };
  }
  return DEFAULT_SIZES[ad.ad_type] ?? FALLBACK_SIZE;
}

/**
 * Renders the active advertisements configured for one placement.
 *
 * Each snippet runs inside its own iframe:
 *   - `allow-scripts` lets the ad run at all,
 *   - `allow-same-origin` is required by Adsterra (their loader touches
 *     cookies/localStorage, which throws in an opaque-origin document),
 *   - no `allow-top-navigation` / no parent access beyond that.
 * Frames are `loading="lazy"`, so ads never enter the critical path and the
 * page's LCP/HTML weight stays untouched. Nothing simulates views or clicks.
 *
 * Snippet dimensions are read from the code itself, so a 160×300 banner and a
 * full-width social bar both fit without hard-coding sizes per placement.
 */
export function AdSlot({ placement, advertisements, className = "" }: AdSlotProps) {
  const [rows, setRows] = useState<Advertisement[] | null>(advertisements ?? null);

  useEffect(() => {
    if (advertisements) {
      setRows(advertisements);
      return;
    }
    let cancelled = false;
    getActiveAdvertisements()
      .then((items) => {
        if (!cancelled) setRows(items);
      })
      .catch(() => {
        if (!cancelled) setRows([]);
      });
    return () => {
      cancelled = true;
    };
  }, [advertisements]);

  if (!rows || rows.length === 0) return null;

  const ads = rows.filter(
    (item) => item.placement === placement && (item.ad_code ?? "").trim().length > 0
  );
  if (ads.length === 0) return null;

  return (
    <div className={`my-6 flex flex-col items-center gap-4 ${className}`}>
      {ads.map((ad) => {
        const size = sizeFor(ad);
        return (
          <aside
            key={ad.id}
            aria-label={`Advertisement: ${ad.name}`}
            data-ad-placement={placement}
            className="w-full overflow-hidden rounded-card border border-white/10 bg-ink-900/60"
            style={size.width ? { maxWidth: `${size.width}px` } : undefined}
          >
            <p className="border-b border-white/10 bg-white/[0.02] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
              Advertisement
            </p>
            <div className="flex justify-center bg-ink-950/40">
              <iframe
                title={ad.name}
                srcDoc={ad.ad_code ?? ""}
                sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
                loading="lazy"
                referrerPolicy="no-referrer"
                scrolling="no"
                className="block border-0"
                style={{
                  width: size.width ? `${size.width}px` : "100%",
                  height: `${size.height}px`,
                  maxWidth: "100%",
                }}
              />
            </div>
          </aside>
        );
      })}
    </div>
  );
}
