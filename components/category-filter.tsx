"use client";

import { useMemo, useState } from "react";
import { Film } from "lucide-react";
import type { Category, MovieWithCategory } from "@/lib/types";
import { MediaCard } from "./media-card";

interface CategoryFilterProps {
  categories: Category[];
  movies: MovieWithCategory[];
}

/**
 * Chips + poster grid. The chips are pure client-side filtering of the
 * already-loaded list, so switching category costs nothing.
 */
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
    <div>
      {/* Category chips */}
      <div
        className="no-scrollbar -mx-4 mb-5 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0"
        role="group"
        aria-label="Filter movies by category"
      >
        <button
          type="button"
          onClick={() => setSelected("all")}
          aria-pressed={selected === "all"}
          className={`shrink-0 rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-colors duration-150 ${
            selected === "all"
              ? "bg-white text-ink-950"
              : "border border-line text-neutral-300 hover:border-line-strong hover:text-white"
          }`}
        >
          All
        </button>
        {categories.map((category) => (
          <button
            key={category.id}
            type="button"
            onClick={() => setSelected(category.slug)}
            aria-pressed={selected === category.slug}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-colors duration-150 ${
              selected === category.slug
                ? "bg-white text-ink-950"
                : "border border-line text-neutral-300 hover:border-line-strong hover:text-white"
            }`}
          >
            {category.name}
          </button>
        ))}
      </div>

      {visibleMovies.length > 0 ? (
        <div
          key={selected}
          className="animate-fade-in grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-4 md:grid-cols-4 lg:grid-cols-5"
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
        <div className="flex flex-col items-center justify-center rounded-card border border-dashed border-line bg-white/[0.02] py-14 text-center">
          <Film className="h-8 w-8 text-neutral-600" />
          <p className="mt-3 text-[13px] font-medium text-neutral-300">
            No movies in this category yet.
          </p>
          <button
            type="button"
            onClick={() => setSelected("all")}
            className="mt-3 text-[12px] font-semibold text-crimson-400 transition-colors hover:text-crimson-300"
          >
            Show all movies
          </button>
        </div>
      )}
    </div>
  );
}
