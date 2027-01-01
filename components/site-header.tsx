"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Menu, Play, Search, X } from "lucide-react";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Movies", href: "/browse/movies/" },
  { label: "Series", href: "/browse/series/" },
  { label: "Bangla", href: "/browse/bangla/" },
  { label: "Hindi", href: "/browse/hindi/" },
  { label: "Top Rated", href: "/browse/top-rated/" },
];

export function SiteHeader() {
  const router = useRouter();
  const pathname = usePathname() ?? "/";
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen && !searchOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen, searchOpen]);

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setSearchOpen(false);
    setMenuOpen(false);
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  }

  return (
    <header
      className={`sticky top-0 z-50 transition-colors duration-200 ${
        scrolled || menuOpen || searchOpen
          ? "border-b border-line bg-ink-950/85 backdrop-blur-xl"
          : "border-b border-transparent bg-gradient-to-b from-ink-950/90 to-transparent"
      }`}
    >
      <div className="container-page flex h-14 items-center gap-2 sm:h-16 sm:gap-4">
        {/* Wordmark */}
        <Link href="/" className="flex shrink-0 items-center gap-2" aria-label="VIPVideoZoneBD — Home">
          <span className="flex h-7 w-7 items-center justify-center rounded-[8px] bg-crimson-500 shadow-[0_4px_14px_-6px_rgba(225,29,56,0.9)]">
            <Play className="ml-[1px] h-3.5 w-3.5 fill-white text-white" />
          </span>
          <span className="text-[15px] font-semibold tracking-[-0.015em] text-white">
            VIPVideoZone<span className="text-crimson-400">BD</span>
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="ml-4 hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {navLinks.map((link) => {
            const active = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
            return (
              <Link
                key={link.label}
                href={link.href}
                className={`relative rounded-md px-3 py-2 text-[13px] font-medium transition-colors ${
                  active ? "text-white" : "text-neutral-400 hover:text-white"
                }`}
              >
                {link.label}
                {active && (
                  <span className="absolute inset-x-3 -bottom-[1px] h-[2px] rounded-full bg-crimson-500" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Desktop search */}
        <form
          onSubmit={submitSearch}
          role="search"
          className="ml-auto hidden w-full max-w-[260px] lg:block"
        >
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-500" />
            <input
              type="search"
              name="q"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search titles…"
              aria-label="Search movies and series"
              className="h-9 w-full rounded-btn border border-line bg-white/[0.04] pl-9 pr-3 text-[13px] text-white placeholder:text-neutral-500 outline-none transition-colors focus:border-line-strong focus:bg-white/[0.07]"
            />
          </div>
        </form>

        {/* Mobile actions */}
        <div className="ml-auto flex items-center gap-1 lg:hidden">
          <button
            type="button"
            onClick={() => {
              setSearchOpen((open) => !open);
              setMenuOpen(false);
            }}
            aria-label={searchOpen ? "Close search" : "Open search"}
            aria-expanded={searchOpen}
            className="flex h-9 w-9 items-center justify-center rounded-btn text-neutral-300 transition-colors hover:bg-white/[0.06] hover:text-white"
          >
            {searchOpen ? <X className="h-[18px] w-[18px]" /> : <Search className="h-[18px] w-[18px]" />}
          </button>
          <button
            type="button"
            onClick={() => {
              setMenuOpen((open) => !open);
              setSearchOpen(false);
            }}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            className="flex h-9 w-9 items-center justify-center rounded-btn text-neutral-300 transition-colors hover:bg-white/[0.06] hover:text-white"
          >
            {menuOpen ? <X className="h-[18px] w-[18px]" /> : <Menu className="h-[18px] w-[18px]" />}
          </button>
        </div>
      </div>

      {/* Mobile search sheet */}
      {searchOpen && (
        <div className="border-t border-line px-4 py-3 lg:hidden">
          <form onSubmit={submitSearch} role="search" className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
            <input
              type="search"
              name="q"
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search movies, series, genre…"
              aria-label="Search movies and series"
              className="h-11 w-full rounded-btn border border-line bg-white/[0.05] pl-10 pr-3 text-sm text-white placeholder:text-neutral-500 outline-none focus:border-line-strong"
            />
          </form>
        </div>
      )}

      {/* Mobile menu sheet */}
      {menuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="animate-fade-in border-t border-line px-4 pb-4 pt-2 lg:hidden"
        >
          <ul className="flex flex-col">
            {navLinks.map((link) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  className="flex items-center justify-between border-b border-line/60 py-3 text-sm font-medium text-neutral-200 last:border-0"
                >
                  {link.label}
                  <span aria-hidden className="text-neutral-600">
                    ›
                  </span>
                </Link>
              </li>
            ))}
            <li>
              <Link href="/search" className="flex items-center justify-between py-3 text-sm font-medium text-neutral-200">
                Search
                <span aria-hidden className="text-neutral-600">
                  ›
                </span>
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
