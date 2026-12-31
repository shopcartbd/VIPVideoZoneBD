"use client";

import Link from "next/link";
import { Children, useRef, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface MediaRowProps {
  /** Anchor id so header/footer links can jump straight to the row. */
  id?: string;
  title: string;
  /** Small label above the title, e.g. "Curated". */
  eyebrow?: string;
  seeAllHref?: string;
  seeAllLabel?: string;
  children: ReactNode;
}

/**
 * Streaming-style carousel: a snap-scrolling row on touch devices that turns
 * into a normal row with arrow controls on larger screens.
 */
export function MediaRow({
  id,
  title,
  eyebrow,
  seeAllHref,
  seeAllLabel = "See all",
  children,
}: MediaRowProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const items = Children.toArray(children);

  if (items.length === 0) return null;

  const scrollBy = (direction: number) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({ left: direction * track.clientWidth * 0.8, behavior: "smooth" });
  };

  return (
    <section id={id} className="defer-paint scroll-mt-20">
      <div className="section-heading">
        <div>
          {eyebrow && <p className="eyebrow mb-1.5">{eyebrow}</p>}
          <h2 className="section-title">{title}</h2>
        </div>
        <div className="flex items-center gap-2">
          {seeAllHref && (
            <Link
              href={seeAllHref}
              className="rounded-btn px-2 py-1 text-[12px] font-medium text-neutral-400 transition-colors hover:text-white"
            >
              {seeAllLabel}
            </Link>
          )}
          <div className="hidden items-center gap-1 lg:flex">
            <button
              type="button"
              onClick={() => scrollBy(-1)}
              aria-label={`Scroll ${title} left`}
              className="flex h-8 w-8 items-center justify-center rounded-btn border border-line text-neutral-400 transition-colors hover:border-line-strong hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollBy(1)}
              aria-label={`Scroll ${title} right`}
              className="flex h-8 w-8 items-center justify-center rounded-btn border border-line text-neutral-400 transition-colors hover:border-line-strong hover:text-white"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <div
        ref={trackRef}
        className="hscroll -mx-4 gap-3 px-4 pb-1 sm:-mx-6 sm:gap-4 sm:px-6 lg:mx-0 lg:px-0"
      >
        {items.map((child, index) => (
          <div
            key={index}
            className="w-[132px] shrink-0 snap-start sm:w-[148px] lg:w-[164px]"
          >
            {child}
          </div>
        ))}
      </div>
    </section>
  );
}
