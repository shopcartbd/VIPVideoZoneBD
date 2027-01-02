import type { Metadata } from "next";
import { Heart, Sparkles } from "lucide-react";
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

const SERIF = "Georgia, 'Times New Roman', 'Noto Serif Bengali', serif";

export default function RomancePage() {
  return (
    <div className="container-page pb-16 pt-6 sm:pt-8">
      {/* Distinct romantic hero — CSS only, no image downloads. */}
      <div className="relative mb-10 overflow-hidden rounded-[22px] border border-rose-400/25 bg-[radial-gradient(120%_160%_at_85%_-20%,rgba(244,63,94,0.35),transparent_55%),radial-gradient(90%_140%_at_-10%_110%,rgba(190,24,93,0.28),transparent_55%),linear-gradient(135deg,#2a0a14_0%,#170a12_48%,#0a0b0e_100%)] px-6 py-12 shadow-[0_24px_60px_-30px_rgba(225,29,72,0.45)] sm:px-10 sm:py-16">
        {/* Soft glows */}
        <div
          aria-hidden
          className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-rose-500/20 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-24 left-1/4 h-56 w-56 rounded-full bg-pink-600/15 blur-3xl"
        />
        {/* Scattered hearts */}
        <Heart aria-hidden className="pointer-events-none absolute right-8 top-8 h-24 w-24 rotate-12 text-rose-400/15" />
        <Heart aria-hidden className="pointer-events-none absolute bottom-10 right-32 hidden h-10 w-10 -rotate-12 text-rose-300/20 sm:block" />
        <Heart aria-hidden className="pointer-events-none absolute right-56 top-14 hidden h-6 w-6 rotate-6 text-pink-300/25 lg:block" />
        <Heart aria-hidden className="pointer-events-none absolute bottom-6 right-10 h-6 w-6 -rotate-6 text-rose-300/25" />

        <div className="relative max-w-2xl">
          <p className="inline-flex items-center gap-1.5 rounded-full border border-rose-300/30 bg-rose-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-rose-200">
            <Sparkles className="h-3 w-3" aria-hidden />
            VIPVideoZoneBD presents
          </p>
          <h1
            className="mt-4 text-5xl font-bold italic leading-[1.05] text-white sm:text-6xl"
            style={{ fontFamily: SERIF }}
          >
            Romance
          </h1>
          <p
            className="mt-2 text-lg italic text-rose-200/90 sm:text-xl"
            style={{ fontFamily: SERIF }}
          >
            Love stories, hand-picked for you.
          </p>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-neutral-300 sm:text-base">
            A corner of the site devoted to love stories — romantic movies and
            series chosen by our team, each with an official way to watch.
            Save your favourites to your watchlist and come back anytime.
          </p>
          <div className="mt-6 flex flex-wrap gap-2 text-[11px] font-medium text-rose-100/90">
            {["Hand-picked titles", "Movies & series", "Official ways to watch"].map(
              (label) => (
                <span
                  key={label}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 backdrop-blur-sm"
                >
                  <Heart className="h-3 w-3 fill-rose-400 text-rose-400" aria-hidden />
                  {label}
                </span>
              )
            )}
          </div>
        </div>
      </div>

      <AdSlot placement="home_mid" />

      <RomanceSection />
    </div>
  );
}
