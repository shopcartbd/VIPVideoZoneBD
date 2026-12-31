"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Crown, Menu, Search, X } from "lucide-react";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Movies", href: "/#latest-movies" },
  { label: "Series", href: "/#popular-series" },
  { label: "Categories", href: "/#categories" },
];

export function SiteHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = query.trim();
    if (trimmed) router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  }

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-all duration-300 ${
        scrolled
          ? "border-white/10 bg-ink-950/90 shadow-lg shadow-black/40 backdrop-blur-xl"
          : "border-white/5 bg-gradient-to-b from-ink-950/95 to-ink-950/60 backdrop-blur-md"
      }`}
    >
      <div className="container-page flex h-16 items-center gap-3 sm:h-[72px] sm:gap-6">
        {/* Logo */}
        <Link
          href="/"
          className="group flex shrink-0 items-center gap-2.5 focus:outline-none"
          aria-label="VIPVideoZoneBD Home"
        >
          <span className="relative flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-crimson-600 via-crimson-500 to-gold-500 shadow-glow transition-transform duration-300 group-hover:scale-105">
            <Crown className="h-5 w-5 text-white" strokeWidth={2.4} />
          </span>
          <span className="font-display text-base font-extrabold tracking-tight text-white sm:text-lg">
            VIP<span className="text-gradient-gold">VideoZone</span>
            <span className="text-crimson-400">BD</span>
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="rounded-md px-3 py-2 text-sm font-medium text-neutral-300 transition-colors hover:bg-white/5 hover:text-gold-300"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Search */}
        <form onSubmit={handleSearch} className="ml-auto hidden min-w-0 flex-1 max-w-sm lg:block" role="search">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search movies, series, genres..."
              aria-label="Search movies and series"
              className="w-full rounded-lg border border-white/10 bg-white/5 py-2 pl-9 pr-3 text-sm text-white placeholder:text-neutral-500 outline-none transition-all focus:border-gold-500/60 focus:bg-white/10 focus:ring-2 focus:ring-crimson-500/20"
            />
          </div>
        </form>

        {/* Mobile / tablet actions */}
        <div className="ml-auto flex items-center gap-2 lg:hidden">
          <Link
            href="/search"
            aria-label="Search"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-neutral-300 transition-colors hover:text-gold-300"
          >
            <Search className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-neutral-200 transition-colors hover:text-gold-300"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile / tablet search bar */}
      <div className="container-page pb-3 lg:hidden">
        <form onSubmit={handleSearch} role="search">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search movies & series..."
              aria-label="Search movies and series"
              className="w-full rounded-lg border border-white/10 bg-white/5 py-2 pl-9 pr-3 text-sm text-white placeholder:text-neutral-500 outline-none focus:border-gold-500/60"
            />
          </div>
        </form>
      </div>

      {/* Mobile nav drawer */}
      {menuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="animate-fade-in border-t border-white/10 bg-ink-900/95 px-4 py-3 lg:hidden"
        >
          <div className="container-page flex flex-col gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-neutral-200 transition-colors hover:bg-white/5 hover:text-gold-300"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
