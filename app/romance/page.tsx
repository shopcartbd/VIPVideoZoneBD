import type { Metadata } from "next";
import { Heart } from "lucide-react";
import { RomanceSection } from "@/components/romance-section";

export const metadata: Metadata = {
  title: "Romance — Love Stories, Hand-Picked",
  description:
    "Hand-picked romantic movies and series on VIPVideoZoneBD — love stories with posters, ratings and official ways to watch.",
  alternates: { canonical: "/romance/" },
  openGraph: {
    title: "Romance — VIPVideoZoneBD",
    description:
      "Hand-picked romantic movies and series — love stories with official ways to watch.",
    url: "/romance/",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Romance — VIPVideoZoneBD",
    description: "Hand-picked romantic movies and series.",
  },
};

export default function RomancePage() {
  return (
    <div className="container-page pb-14 pt-6 sm:pt-8">
      <div className="relative mb-10 overflow-hidden rounded-card border border-rose-500/20 bg-gradient-to-br from-rose-950/60 via-ink-900 to-ink-950 px-6 py-10 sm:px-10 sm:py-14">
        <Heart
          aria-hidden
          className="pointer-events-none absolute -right-6 -top-6 h-40 w-40 text-rose-500/10"
        />
        <p className="eyebrow mb-2 text-rose-300">Love stories</p>
        <h1 className="font-display text-3xl font-bold text-white sm:text-4xl">
          Romance
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-neutral-300 sm:text-base">
          A hand-picked corner for love stories — romantic movies and series
          chosen by our team, with official ways to watch each title.
        </p>
      </div>

      <RomanceSection />
    </div>
  );
}
