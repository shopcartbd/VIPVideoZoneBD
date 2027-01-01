/**
 * Reserved ad slot — INERT by design.
 *
 * Omar plans to add Adsterra later; until then this renders NOTHING and makes
 * no network calls. Set NEXT_PUBLIC_ADS_ENABLED=true (Vercel env) only when
 * the ad network is actually integrated, to preview the reserved space.
 *
 * IMPORTANT: turning ads on makes the site commercial. The TMDB Developer
 * Plan in use is personal/non-commercial — it must be upgraded/licensed
 * BEFORE any ad goes live.
 */
export function AdPlaceholder({ placement, className = "" }: { placement: string; className?: string }) {
  if (process.env.NEXT_PUBLIC_ADS_ENABLED !== "true") return null;
  return (
    <aside
      aria-label="Advertisement"
      data-ad-placement={placement}
      className={`flex min-h-[100px] items-center justify-center rounded-card border border-dashed border-line bg-white/[0.02] ${className}`}
    >
      <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-neutral-600">
        Advertisement
      </span>
    </aside>
  );
}
