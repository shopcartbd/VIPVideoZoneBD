"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Crown, Mail, ShieldCheck } from "lucide-react";
import { AdSlot } from "./ad-slot";
import { getActiveAdvertisements } from "@/lib/ads";
import type { Advertisement } from "@/lib/types";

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

  const adPlacement = advertisements.some((ad) => ad.placement === "footer" && ad.ad_code);
  return (
    <footer className="mt-16 border-t border-white/10 bg-ink-900">
      <div className="container-page py-12">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2 lg:col-span-1">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-crimson-600 to-gold-500">
                <Crown className="h-5 w-5 text-white" />
              </span>
              <span className="font-display text-lg font-extrabold text-white">
                VIP<span className="text-gradient-gold">VideoZone</span>
                <span className="text-crimson-400">BD</span>
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-neutral-400">
              Your destination for movies and series in Bangladesh. Stream external-hosted
              video in HD or download for offline viewing, anytime.
            </p>
            <p className="mt-4 inline-flex items-center gap-2 text-xs text-neutral-500">
              <ShieldCheck className="h-3.5 w-3.5 text-gold-500" />
              External-hosted media only
            </p>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-neutral-400">
              <li><Link href="/" className="transition-colors hover:text-gold-300">Home</Link></li>
              <li><Link href="/#latest-movies" className="transition-colors hover:text-gold-300">Movies</Link></li>
              <li><Link href="/#popular-series" className="transition-colors hover:text-gold-300">Series</Link></li>
              <li><Link href="/#categories" className="transition-colors hover:text-gold-300">Categories</Link></li>
              <li><Link href="/search" className="transition-colors hover:text-gold-300">Search</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Information
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-neutral-400">
              <li><Link href="/about" className="transition-colors hover:text-gold-300">About</Link></li>
              <li><Link href="/contact" className="transition-colors hover:text-gold-300">Contact</Link></li>
              <li><Link href="/privacy" className="transition-colors hover:text-gold-300">Privacy Policy</Link></li>
              <li><Link href="/terms" className="transition-colors hover:text-gold-300">Terms of Service</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Get in Touch
            </h3>
            <p className="mt-4 text-sm leading-relaxed text-neutral-400">
              Questions, feedback or content requests? We&apos;d love to hear from you.
            </p>
            <a
              href="mailto:support@vipvideozonebd.com"
              className="mt-4 inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-gold-300 transition-colors hover:border-gold-500/40 hover:bg-white/10"
            >
              <Mail className="h-4 w-4" />
              support@vipvideozonebd.com
            </a>
          </div>
        </div>

        {adPlacement && (
          <div className="mt-8">
            <AdSlot advertisements={advertisements} placement="footer" />
          </div>
        )}

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-neutral-500 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} VIPVideoZoneBD. All rights reserved.</p>
          <p>Videos are hosted and streamed from authorized external providers.</p>
        </div>
      </div>
    </footer>
  );
}
