import type { Advertisement } from "@/lib/types";

interface AdSlotProps {
  advertisements: Advertisement[];
  placement: string;
}

/**
 * Renders active advertisements configured for a placement — but ONLY when
 * NEXT_PUBLIC_ADS_ENABLED=true. Default is OFF: Omar will add Adsterra later,
 * and until then no ad code runs and nothing renders (no layout shift).
 *
 * IMPORTANT: enabling ads makes the site commercial; the TMDB plan in use is
 * personal/non-commercial and must be upgraded/licensed before ads go live.
 *
 * When enabled, ad snippets run inside a sandboxed iframe so third-party ad
 * scripts cannot read the site's DOM, cookies or Supabase session. Rendering
 * happens on page view only — nothing simulates views or clicks.
 */
export function AdSlot({ advertisements, placement }: AdSlotProps) {
  if (process.env.NEXT_PUBLIC_ADS_ENABLED !== "true") return null;
  const ads = advertisements.filter(
    (item) => item.placement === placement && (item.ad_code ?? "").trim().length > 0
  );
  if (ads.length === 0) return null;

  return (
    <div className="my-6 space-y-4">
      {ads.map((ad) => (
        <aside
          key={ad.id}
          aria-label={`Advertisement: ${ad.name}`}
          data-ad-placement={placement}
          className="overflow-hidden rounded-card border border-white/10 bg-ink-900/60"
        >
          <p className="border-b border-white/10 bg-white/[0.02] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
            Advertisement
          </p>
          <iframe
            title={ad.name}
            srcDoc={ad.ad_code ?? ""}
            sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"
            loading="lazy"
            referrerPolicy="no-referrer"
            scrolling="no"
            className="h-24 w-full border-0"
          />
        </aside>
      ))}
    </div>
  );
}
