import type { Metadata } from "next";
import { WatchlistPageClient } from "@/components/watchlist";

export const metadata: Metadata = {
  title: "My watchlist",
  description: "Movies and series you saved on VIPVideoZoneBD.",
  robots: { index: false, follow: false },
};

export default function WatchlistPage() {
  return (
    <div className="container-page pb-12 pt-6 sm:pt-8">
      <p className="eyebrow mb-1.5">Saved for later</p>
      <h1 className="page-title">My watchlist</h1>
      <p className="mt-2 max-w-2xl text-sm text-neutral-400">
        Titles you bookmarked, ready whenever you are.
      </p>
      <WatchlistPageClient />
    </div>
  );
}
