"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bookmark, Film, Home, Search, Tv } from "lucide-react";

const items = [
  { label: "Home", href: "/", icon: Home, match: (p: string) => p === "/" },
  { label: "Movies", href: "/browse/movies/", icon: Film, match: (p: string) => p.startsWith("/browse/movies") || p.startsWith("/movie/") },
  { label: "Series", href: "/browse/series/", icon: Tv, match: (p: string) => p.startsWith("/browse/series") || p.startsWith("/series/") },
  { label: "Search", href: "/search", icon: Search, match: (p: string) => p.startsWith("/search") },
  { label: "Watchlist", href: "/watchlist/", icon: Bookmark, match: (p: string) => p.startsWith("/watchlist") },
];

/**
 * Mobile-only bottom navigation.
 * Thumb-reachable, safe-area aware, and it keeps the top bar free for search.
 */
export function MobileTabBar() {
  const pathname = usePathname() ?? "/";

  // Admin has its own navigation — keep the public tab bar out of the way.
  if (pathname.startsWith("/admin")) return null;

  return (
    <nav
      aria-label="Primary"
      className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-line bg-ink-950/90 backdrop-blur-xl lg:hidden"
    >
      <ul className="mx-auto flex max-w-md items-stretch justify-between px-2">
        {items.map((item) => {
          const active = item.match(pathname);
          const Icon = item.icon;
          return (
            <li key={item.label} className="flex-1">
              <Link
                href={item.href}
                className={`flex flex-col items-center gap-1 py-2.5 text-[10px] font-medium tracking-wide transition-colors ${
                  active ? "text-white" : "text-neutral-500 hover:text-neutral-300"
                }`}
                aria-current={active ? "page" : undefined}
              >
                <Icon
                  className={`h-[19px] w-[19px] ${active ? "text-crimson-400" : ""}`}
                  strokeWidth={active ? 2.4 : 1.9}
                />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
