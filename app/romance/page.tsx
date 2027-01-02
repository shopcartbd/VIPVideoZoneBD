import type { Metadata } from "next";
import { AdSlot } from "@/components/ad-slot";
import { RomanceSection } from "@/components/romance-section";

export const metadata: Metadata = {
  title: "Romance — Love Stories, Hand-Picked",
  description:
    "A hand-picked corner for love stories on VIPVideoZoneBD — romantic movies and series chosen by our team, with posters, ratings and official ways to watch.",
  alternates: { canonical: "/romance/" },
  openGraph: {
    title: "Romance — Love Stories, Hand-Picked",
    description:
      "Hand-picked romantic movies and series — love stories with official ways to watch, in their own corner of VIPVideoZoneBD.",
    url: "/romance/",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Romance — VIPVideoZoneBD",
    description: "Hand-picked romantic movies and series, with official ways to watch.",
  },
};

/**
 * Romance collection.
 *
 * Deliberately restrained: the same surface, hairline and type scale as the
 * rest of the site, with a single rose accent line marking the collection.
 * No glow layers, no gradient washes — a collection should look like an
 * editorial section of the site, not a separate landing page.
 */
export default function RomancePage() {
  return (
    <div className="container-page pb-16 pt-5 sm:pt-7">
      <header className="relative overflow-hidden rounded-card border border-line bg-ink-900">
        <div className="relative px-6 py-10 sm:px-10 sm:py-14">
          <p className="eyebrow">Collection</p>
          <h1 className="mt-2.5 text-[30px] font-semibold leading-[1.1] tracking-[-0.02em] text-white sm:text-[40px]">
            Romance
          </h1>
          <span aria-hidden className="mt-4 block h-0.5 w-10 rounded-full bg-rose-500" />
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-neutral-400 sm:text-[15px]">
            Love stories, picked by hand. Romantic movies and series from our
            catalog — each with an official way to watch, and yours to save to
            your watchlist.
          </p>

          <ul className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px] text-neutral-500">
            <li className="flex items-center gap-1.5">
              <span aria-hidden className="h-1 w-1 rounded-full bg-rose-500/70" />
              Hand-picked by our team
            </li>
            <li className="flex items-center gap-1.5">
              <span aria-hidden className="h-1 w-1 rounded-full bg-rose-500/70" />
              Movies &amp; series
            </li>
            <li className="flex items-center gap-1.5">
              <span aria-hidden className="h-1 w-1 rounded-full bg-rose-500/70" />
              Official watch links
            </li>
          </ul>
        </div>
      </header>

      <AdSlot placement="home_mid" />

      <RomanceSection />
    </div>
  );
}
