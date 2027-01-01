"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Mail, Play, ShieldCheck } from "lucide-react";
import { AdSlot } from "./ad-slot";
import { getActiveAdvertisements } from "@/lib/ads";
import type { Advertisement } from "@/lib/types";

const exploreLinks = [
  { label: "Home", href: "/" },
  { label: "Movies", href: "/browse/movies/" },
  { label: "Series", href: "/browse/series/" },
  { label: "Bangla", href: "/browse/bangla/" },
  { label: "Hindi", href: "/browse/hindi/" },
  { label: "Romance", href: "/romance/" },
  { label: "Search", href: "/search" },
  { label: "My watchlist", href: "/watchlist/" },
];

const infoLinks = [
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
  { label: "DMCA", href: "/dmca" },
];

export function SiteFooter() {
  const [advertisements, setAdvertisements] = useState<Advertisement[]>([]);

  useEffect(() => {
    let active = true;
    getActiveAdvertisements().then((ads) => {
      if (active) setAdvertisements(ads);
    });
    return () => {
      active = false;
    };
  }, []);

  const hasFooterAd = advertisements.some((ad) => ad.placement === "footer" && ad.ad_code);

  return (
    <footer className="mt-14 border-t border-line bg-ink-900/60">
      <div className="container-page pb-24 pt-10 lg:pb-10">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <Link href="/" className="inline-flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-[8px] bg-crimson-500">
                <Play className="ml-[1px] h-3.5 w-3.5 fill-white text-white" />
              </span>
              <span className="text-[15px] font-semibold tracking-[-0.015em] text-white">
                VIPVideoZone<span className="text-crimson-400">BD</span>
              </span>
            </Link>
            <p className="mt-3 max-w-xs text-[13px] leading-relaxed text-neutral-500">
              Discover movies and series for Bangladesh — posters, ratings, trailers
              and where to watch legally.
            </p>
            <p className="mt-3 inline-flex items-center gap-1.5 text-[11px] text-neutral-500">
              <ShieldCheck className="h-3.5 w-3.5 text-neutral-600" />
              Posters, ratings & trailers via TMDB
            </p>
            <p className="mt-4 max-w-xs text-[11px] leading-relaxed text-neutral-600">
              Title data, posters and ratings from{" "}
              <a
                href="https://www.themoviedb.org/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold tracking-wide text-neutral-400 hover:text-white"
              >
                TMDB
              </a>
              . This product uses the TMDB API but is not endorsed or certified by TMDB.
            </p>
          </div>

          <nav aria-label="Explore">
            <h3 className="eyebrow">Explore</h3>
            <ul className="mt-3 space-y-2">
              {exploreLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-[13px] text-neutral-400 transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h3 className="eyebrow">Information</h3>
            <ul className="mt-3 space-y-2">
              {infoLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-[13px] text-neutral-400 transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <a
              href="mailto:support@vipvideozonebd.com"
              className="mt-4 inline-flex items-center gap-1.5 text-[13px] text-neutral-400 transition-colors hover:text-white"
            >
              <Mail className="h-3.5 w-3.5" /> support@vipvideozonebd.com
            </a>
          </div>
        </div>

        {hasFooterAd && (
          <div className="mt-8">
            <AdSlot advertisements={advertisements} placement="footer" />
          </div>
        )}

        <div className="mt-8 flex flex-col items-start justify-between gap-2 border-t border-line pt-5 text-[11px] text-neutral-600 sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} VIPVideoZoneBD. All rights reserved.</p>
          <p>Title data and artwork via TMDB and JustWatch.</p>
        </div>
      </div>
    </footer>
  );
}
