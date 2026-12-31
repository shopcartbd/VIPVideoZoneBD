"use client";

import { useMemo, useState } from "react";
import { Film } from "lucide-react";
import type { Category, MovieWithCategory } from "@/lib/types";
import { MediaCard } from "./media-card";

interface CategoryFilterProps {
  categories: Category[];
  movies: MovieWithCategory[];
}

export function CategoryFilter({ categories, movies }: CategoryFilterProps) {
  const [selected, setSelected] = useState<string>("all");

  const visibleMovies = useMemo(() => {
    if (selected === "all") return movies;
    return movies.filter(
      (movie) =>
        movie.category?.slug === selected ||
        movie.genre?.toLowerCase().includes(selected.toLowerCase())
    );
  }, [movies, selected]);

  return (
    <section id="latest-movies" className="scroll-mt-24">
      <div className="section-heading">
        <div>
          <h2 className="section-title">
            Trending &amp; <span className="text-gradient-gold">Latest Movies</span>
          </h2>
          <span className="accent-line" />
        </div>
        <span className="hidden text-xs uppercase tracking-widest text-neutral-500 sm:block">
          {visibleMovies.length} {visibleMovies.length === 1 ? "title" : "titles"}
        </span>
      </div>

      {/* Category filter chips */}
      <div
        id="categories"
        className="no-scrollbar mb-6 flex scroll-mt-24 gap-2 overflow-x-auto pb-1"
        role="group"
        aria-label="Filter movies by category"
      >
        <button
          type="button"
          onClick={() => setSelected("all")}
          aria-pressed={selected === "all"}
          className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-all duration-200 sm:text-sm ${
            selected === "all"
              ? "bg-gradient-to-r from-crimson-600 to-crimson-500 text-white shadow-glow"
              : "border border-white/10 bg-white/5 text-neutral-300 hover:border-gold-500/40 hover:text-gold-300"
          }`}
        >
          All Movies
        </button>
        {categories.map((category) => (
          <button
            key={category.id}
            type="button"
            onClick={() => setSelected(category.slug)}
            aria-pressed={selected === category.slug}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-all duration-200 sm:text-sm ${
              selected === category.slug
                ? "bg-gradient-to-r from-gold-600 to-gold-500 text-ink-950 shadow-gold"
                : "border border-white/10 bg-white/5 text-neutral-300 hover:border-gold-500/40 hover:text-gold-300"
            }`}
          >
            {category.name}
          </button>
        ))}
      </div>

      {/* Responsive 2-column mobile grid */}
      {visibleMovies.length > 0 ? (
        <div
          key={selected}
          className="animate-fade-in grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5"
        >
          {visibleMovies.map((movie, index) => (
            <MediaCard
              key={movie.id}
              href={`/movie/${movie.slug}/`}
              title={movie.title}
              posterUrl={movie.poster_url}
              seed={index}
              year={movie.release_year}
              quality={movie.quality}
              language={movie.language}
              genre={movie.genre}
              featured={movie.featured}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/15 bg-white/5 py-16 text-center">
          <Film className="h-10 w-10 text-neutral-600" />
          <p className="mt-3 text-sm font-medium text-neutral-300">
            No movies in this category yet.
          </p>
          <button
            type="button"
            onClick={() => setSelected("all")}
            className="mt-4 text-xs font-semibold text-gold-400 hover:text-gold-300"
          >
            Show all movies
          </button>
        </div>
      )}
    </section>
  );
}
