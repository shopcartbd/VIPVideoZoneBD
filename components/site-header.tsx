"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Bookmark, Menu, Play, Search, Star, X } from "lucide-react";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Movies", href: "/browse/movies/" },
  { label: "Series", href: "/browse/series/" },
  { label: "Bangla", href: "/browse/bangla/" },
  { label: "Hindi", href: "/browse/hindi/" },
  { label: "Top Rated", href: "/browse/top-rated/" },
  { label: "Romance", href: "/romance/" },
];

interface Suggestion {
  key: string;
  href: string;
  title: string;
  year: number | null;
  rating: number | null;
  language: string | null;
  type: string;
  posterUrl: string | null;
}

/** Search input with instant TMDB suggestions (debounced, abortable). */
function SearchBox({
  autoFocus = false,
  large = false,
  inputRef,
  onNavigate,
}: {
  autoFocus?: boolean;
  large?: boolean;
  inputRef?: React.RefObject<HTMLInputElement | null>;
  onNavigate: () => void;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(-1);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      setOpen(false);
      return;
    }
    const timer = window.setTimeout(async () => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      try {
        const response = await fetch(
          `/api/search/suggest/?q=${encodeURIComponent(trimmed)}`,
          { signal: controller.signal }
        );
        if (!response.ok) return;
        const data = (await response.json()) as { results: Suggestion[] };
        setSuggestions(data.results);
        setHighlight(-1);
        setOpen(data.results.length > 0);
      } catch {
        /* aborted or offline — full search page still works */
      }
    }, 220);
    return () => window.clearTimeout(timer);
  }, [query]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const target = highlight >= 0 ? suggestions[highlight]?.href : null;
    const trimmed = query.trim();
    if (!target && !trimmed) return;
    setOpen(false);
    onNavigate();
    router.push(target ?? `/search?q=${encodeURIComponent(trimmed)}`);
  }

  return (
    <form onSubmit={submit} role="search" className="relative">
      <Search
        className={`pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500 ${
          large ? "h-4 w-4" : "h-3.5 w-3.5"
        }`}
      />
      <input
        ref={inputRef}
        type="search"
        name="q"
        autoFocus={autoFocus}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onFocus={() => suggestions.length && setOpen(true)}
        onBlur={() => window.setTimeout(() => setOpen(false), 150)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown") {
            event.preventDefault();
            setHighlight((h) => Math.min(h + 1, suggestions.length - 1));
          } else if (event.key === "ArrowUp") {
            event.preventDefault();
            setHighlight((h) => Math.max(h - 1, -1));
          } else if (event.key === "Escape") {
            setOpen(false);
          }
        }}
        placeholder={large ? "Search movies, series, genre…" : "Search titles…  ( / )"}
        aria-label="Search movies and series"
        aria-expanded={open}
        role="combobox"
        aria-controls="search-suggestions"
        autoComplete="off"
        className={`w-full rounded-btn border border-line bg-white/[0.04] pl-9 pr-3 text-white placeholder:text-neutral-500 outline-none transition-colors focus:border-line-strong focus:bg-white/[0.07] ${
          large ? "h-11 text-sm" : "h-9 text-[13px]"
        }`}
      />
      {open && (
        <ul
          id="search-suggestions"
          role="listbox"
          className="absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-card border border-line bg-ink-900/95 shadow-lift backdrop-blur-xl"
        >
          {suggestions.map((item, index) => (
            <li key={item.key} role="option" aria-selected={index === highlight}>
              <Link
                href={item.href}
                onClick={onNavigate}
                className={`flex items-center gap-3 px-3 py-2 transition-colors ${
                  index === highlight ? "bg-white/[0.07]" : "hover:bg-white/[0.05]"
                }`}
              >
                {item.posterUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.posterUrl} alt="" loading="lazy" className="h-12 w-8 shrink-0 rounded object-cover" />
                ) : (
                  <span className="h-12 w-8 shrink-0 rounded bg-ink-800" />
                )}
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-medium text-white">{item.title}</span>
                  <span className="mt-0.5 flex items-center gap-1.5 text-[11px] text-neutral-500">
                    <span>{item.type}</span>
                    {item.year && <span>· {item.year}</span>}
                    {item.language && <span>· {item.language}</span>}
                    {item.rating ? (
                      <span className="inline-flex items-center gap-0.5 text-amber-300">
                        · <Star className="h-2.5 w-2.5 fill-current" /> {item.rating.toFixed(1)}
                      </span>
                    ) : null}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}

export function SiteHeader() {
  const pathname = usePathname() ?? "/";
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const desktopSearchRef = useRef<HTMLInputElement>(null);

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
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        setSearchOpen(false);
        return;
      }
      const target = event.target as HTMLElement | null;
      const typing =
        target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);
      if (event.key === "/" && !typing && !event.metaKey && !event.ctrlKey) {
        event.preventDefault();
        if (window.innerWidth >= 1024) desktopSearchRef.current?.focus();
        else setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const closeAll = () => {
    setMenuOpen(false);
    setSearchOpen(false);
  };

  return (
    <header
      className={`sticky top-0 z-50 transition-colors duration-200 ${
        scrolled || menuOpen || searchOpen
          ? "border-b border-line bg-ink-950/85 backdrop-blur-xl"
          : "border-b border-transparent bg-gradient-to-b from-ink-950/90 to-transparent"
      }`}
    >
      <div className="container-page flex h-14 items-center gap-2 sm:h-16 sm:gap-4">
        <Link href="/" className="flex shrink-0 items-center gap-2" aria-label="VIPVideoZoneBD — Home">
          <span className="flex h-7 w-7 items-center justify-center rounded-[8px] bg-crimson-500 shadow-[0_4px_14px_-6px_rgba(225,29,56,0.9)]">
            <Play className="ml-[1px] h-3.5 w-3.5 fill-white text-white" />
          </span>
          <span className="text-[15px] font-semibold tracking-[-0.015em] text-white">
            VIPVideoZone<span className="text-crimson-400">BD</span>
          </span>
        </Link>

        <nav className="ml-4 hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {navLinks.map((link) => {
            const active = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
            return (
              <Link
                key={link.label}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`relative rounded-md px-3 py-2 text-[13px] font-medium transition-colors ${
                  active ? "text-white" : "text-neutral-400 hover:text-white"
                }`}
              >
                {link.label}
                {active && <span className="absolute inset-x-3 -bottom-[1px] h-[2px] rounded-full bg-crimson-500" />}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto hidden w-full max-w-[280px] lg:block">
          <SearchBox inputRef={desktopSearchRef} onNavigate={closeAll} />
        </div>

        <Link
          href="/watchlist/"
          aria-label="My watchlist"
          aria-current={pathname.startsWith("/watchlist") ? "page" : undefined}
          className={`hidden h-9 w-9 shrink-0 items-center justify-center rounded-btn transition-colors lg:flex ${
            pathname.startsWith("/watchlist")
              ? "bg-white/[0.08] text-white"
              : "text-neutral-300 hover:bg-white/[0.06] hover:text-white"
          }`}
        >
          <Bookmark className="h-[18px] w-[18px]" />
        </Link>

        <div className="ml-auto flex items-center gap-1 lg:hidden">
          <button
            type="button"
            onClick={() => { setSearchOpen((open) => !open); setMenuOpen(false); }}
            aria-label={searchOpen ? "Close search" : "Open search"}
            aria-expanded={searchOpen}
            className="flex h-9 w-9 items-center justify-center rounded-btn text-neutral-300 transition-colors hover:bg-white/[0.06] hover:text-white"
          >
            {searchOpen ? <X className="h-[18px] w-[18px]" /> : <Search className="h-[18px] w-[18px]" />}
          </button>
          <button
            type="button"
            onClick={() => { setMenuOpen((open) => !open); setSearchOpen(false); }}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            className="flex h-9 w-9 items-center justify-center rounded-btn text-neutral-300 transition-colors hover:bg-white/[0.06] hover:text-white"
          >
            {menuOpen ? <X className="h-[18px] w-[18px]" /> : <Menu className="h-[18px] w-[18px]" />}
          </button>
        </div>
      </div>

      {searchOpen && (
        <div className="border-t border-line px-4 py-3 lg:hidden">
          <SearchBox autoFocus large onNavigate={closeAll} />
        </div>
      )}

      {menuOpen && (
        <nav aria-label="Mobile navigation" className="animate-fade-in border-t border-line px-4 pb-4 pt-2 lg:hidden">
          <ul className="flex flex-col">
            {[...navLinks, { label: "My watchlist", href: "/watchlist/" }].map((link) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  className="flex items-center justify-between border-b border-line/60 py-3 text-sm font-medium text-neutral-200 last:border-0"
                >
                  {link.label}
                  <span aria-hidden className="text-neutral-600">›</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
