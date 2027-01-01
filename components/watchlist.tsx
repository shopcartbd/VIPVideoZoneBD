"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Bookmark, BookmarkCheck, Check, Share2, Trash2 } from "lucide-react";
import { MediaCard } from "./media-card";
import { MediaRow } from "./media-row";
import {
  clearWatchlist,
  getRecentlyViewed,
  getWatchlist,
  isInWatchlist,
  recordRecentlyViewed,
  toggleWatchlist,
  SAVED_TITLES_EVENT,
  type SavedTitle,
} from "@/lib/watchlist";

type ItemInput = Omit<SavedTitle, "savedAt">;

function useSavedVersion() {
  const [version, setVersion] = useState(0);
  useEffect(() => {
    const bump = () => setVersion((v) => v + 1);
    window.addEventListener(SAVED_TITLES_EVENT, bump);
    window.addEventListener("storage", bump);
    return () => {
      window.removeEventListener(SAVED_TITLES_EVENT, bump);
      window.removeEventListener("storage", bump);
    };
  }, []);
  return version;
}

/** Small bookmark toggle overlaid on poster cards. */
export function WatchlistButton({ item, large = false }: { item: ItemInput; large?: boolean }) {
  const version = useSavedVersion();
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    setSaved(isInWatchlist(item.key));
  }, [item.key, version]);

  const toggle = useCallback(
    (event: React.MouseEvent) => {
      event.preventDefault();
      event.stopPropagation();
      setSaved(toggleWatchlist(item));
    },
    [item]
  );

  if (large) {
    return (
      <button
        type="button"
        onClick={toggle}
        aria-pressed={saved}
        className={saved ? "btn-primary" : "btn-ghost"}
      >
        {saved ? <BookmarkCheck className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />}
        {saved ? "In watchlist" : "Add to watchlist"}
      </button>
    );
  }

  return (
    <span className="pointer-events-none absolute inset-x-0 top-0 aspect-[2/3]">
    <button
      type="button"
      onClick={toggle}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${item.title} from watchlist` : `Save ${item.title} to watchlist`}
      title={saved ? "Remove from watchlist" : "Save to watchlist"}
      className={`pointer-events-auto absolute bottom-2 right-2 z-10 flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur transition-colors ${
        saved
          ? "border-crimson-500/60 bg-crimson-500 text-white"
          : "border-line bg-black/55 text-white/85 hover:bg-black/80 hover:text-white"
      }`}
    >
      {saved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
    </button>
    </span>
  );
}

/** Native share when available, clipboard copy otherwise. */
export function ShareButton({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);
  const share = useCallback(async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: `${title} — VIPVideoZoneBD`, url });
        return;
      }
      throw new Error("no native share");
    } catch {
      try {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      } catch {
        /* clipboard unavailable */
      }
    }
  }, [title]);

  return (
    <button type="button" onClick={share} className="btn-ghost" aria-live="polite">
      {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Share2 className="h-3.5 w-3.5" />}
      {copied ? "Link copied" : "Share"}
    </button>
  );
}

/** Records a detail-page view for the homepage "Recently viewed" row. */
export function RecordRecentView({ item }: { item: ItemInput }) {
  useEffect(() => {
    recordRecentlyViewed(item);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item.key]);
  return null;
}

function savedToCard(item: SavedTitle, index: number) {
  return (
    <MediaCard
      key={item.key}
      href={item.href}
      title={item.title}
      posterUrl={item.posterUrl}
      seed={index}
      year={item.year}
      rating={item.rating}
      language={item.language}
      genre={item.genre}
      type={item.type}
      watchItem={item}
    />
  );
}

/** Homepage row; renders nothing until the visitor has viewed a title. */
export function RecentlyViewedRow() {
  const version = useSavedVersion();
  const [items, setItems] = useState<SavedTitle[]>([]);
  useEffect(() => {
    setItems(getRecentlyViewed());
  }, [version]);
  if (!items.length) return null;
  return (
    <MediaRow eyebrow="Pick up where you left off" title="Recently viewed" seeAllHref="/watchlist/" seeAllLabel="My watchlist">
      {items.map(savedToCard)}
    </MediaRow>
  );
}

/** Full watchlist page body (client-side, localStorage-backed). */
export function WatchlistPageClient() {
  const version = useSavedVersion();
  const [items, setItems] = useState<SavedTitle[] | null>(null);
  useEffect(() => {
    setItems(getWatchlist());
  }, [version]);

  if (items === null) {
    return <div className="skeleton mt-8 aspect-[2/3] w-40 rounded-card" aria-label="Loading watchlist" />;
  }
  if (!items.length) {
    return (
      <div className="mt-10 flex flex-col items-center rounded-card border border-dashed border-line bg-white/[0.02] px-6 py-16 text-center">
        <Bookmark className="h-9 w-9 text-neutral-600" />
        <h2 className="mt-3 text-lg font-semibold text-white">Your watchlist is empty</h2>
        <p className="mt-1.5 max-w-sm text-[13px] leading-relaxed text-neutral-400">
          Tap the bookmark on any poster to save it here for later. Your list stays
          on this device — no account needed.
        </p>
        <Link href="/browse/trending/" className="btn-primary mt-5">
          Browse trending
        </Link>
      </div>
    );
  }
  return (
    <>
      <div className="mt-6 flex items-center justify-between">
        <p className="text-[13px] text-neutral-400">
          {items.length} {items.length === 1 ? "title" : "titles"} saved on this device
        </p>
        <button
          type="button"
          onClick={() => clearWatchlist()}
          className="inline-flex items-center gap-1.5 rounded-btn px-2 py-1 text-[12px] font-medium text-neutral-500 transition-colors hover:text-crimson-300"
        >
          <Trash2 className="h-3.5 w-3.5" /> Clear all
        </button>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
        {items.map(savedToCard)}
      </div>
    </>
  );
}
