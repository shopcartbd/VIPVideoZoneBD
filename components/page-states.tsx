"use client";

import Link from "next/link";
import { Film, Loader2, TriangleAlert } from "lucide-react";

export function PageLoading({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="container-page flex min-h-[50vh] flex-col items-center justify-center gap-3 py-16">
      <Loader2 className="h-6 w-6 animate-spin text-neutral-500" />
      <p className="text-[13px] text-neutral-500">{label}</p>
    </div>
  );
}

/** Poster-shaped placeholders — perceived performance beats a spinner. */
export function PosterGridSkeleton({ count = 10 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index}>
          <div className="skeleton aspect-[2/3] w-full rounded-card" />
          <div className="skeleton mt-2 h-3 w-4/5" />
          <div className="skeleton mt-1.5 h-2.5 w-2/5" />
        </div>
      ))}
    </div>
  );
}

export function MediaRowSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="flex gap-3 overflow-hidden sm:gap-4">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="w-[132px] shrink-0 sm:w-[148px] lg:w-[164px]">
          <div className="skeleton aspect-[2/3] w-full rounded-card" />
          <div className="skeleton mt-2 h-3 w-4/5" />
          <div className="skeleton mt-1.5 h-2.5 w-2/5" />
        </div>
      ))}
    </div>
  );
}

export function HomeSkeleton() {
  return (
    <div className="container-page pb-10 pt-4 sm:pt-6">
      <div className="skeleton aspect-[4/5] w-full rounded-card sm:aspect-[16/9] sm:max-h-[520px]" />
      <div className="mt-8 space-y-6">
        <div>
          <div className="skeleton mb-4 h-3 w-24" />
          <MediaRowSkeleton />
        </div>
        <div>
          <div className="skeleton mb-4 h-3 w-20" />
          <MediaRowSkeleton count={5} />
        </div>
      </div>
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div className="container-page py-6 sm:py-10">
      <div className="flex flex-col gap-6 sm:flex-row sm:gap-8">
        <div className="skeleton aspect-[2/3] w-36 shrink-0 rounded-card sm:w-56" />
        <div className="flex-1 space-y-3">
          <div className="skeleton h-3 w-24" />
          <div className="skeleton h-7 w-3/4" />
          <div className="skeleton h-3 w-1/2" />
          <div className="skeleton h-3 w-full" />
          <div className="skeleton h-3 w-5/6" />
          <div className="skeleton mt-4 h-10 w-36 rounded-btn" />
        </div>
      </div>
      <div className="skeleton mt-8 aspect-video w-full rounded-card" />
    </div>
  );
}

export function PageError({ message }: { message: string }) {
  return (
    <div className="container-page flex min-h-[50vh] flex-col items-center justify-center gap-3 py-16 text-center">
      <TriangleAlert className="h-7 w-7 text-crimson-400" />
      <h1 className="text-lg font-semibold text-white">Something went wrong</h1>
      <p className="max-w-md text-[13px] leading-relaxed text-neutral-400">{message}</p>
      <Link href="/" className="btn-ghost mt-2">
        Back to home
      </Link>
    </div>
  );
}

export function PageNotFound({ label = "Not found" }: { label?: string }) {
  return (
    <div className="container-page flex min-h-[50vh] flex-col items-center justify-center gap-3 py-16 text-center">
      <h1 className="text-xl font-semibold tracking-[-0.01em] text-white">{label}</h1>
      <p className="max-w-md text-[13px] leading-relaxed text-neutral-400">
        This title may have been removed, unpublished, or the link is incorrect.
      </p>
      <Link href="/" className="btn-primary mt-2">
        Browse the catalog
      </Link>
    </div>
  );
}

/** Shown when the catalog is genuinely empty (nothing published yet). */
export function PageEmpty({
  title = "Nothing published yet",
  message = "New movies and series appear here as soon as they are published.",
  actionLabel,
  actionHref,
}: {
  title?: string;
  message?: string;
  actionLabel?: string;
  actionHref?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-card border border-dashed border-line bg-white/[0.02] px-6 py-14 text-center sm:py-20">
      <Film className="h-8 w-8 text-neutral-600" />
      <h2 className="mt-3.5 text-lg font-semibold text-white">{title}</h2>
      <p className="mt-1.5 max-w-sm text-[13px] leading-relaxed text-neutral-400">{message}</p>
      {actionLabel && actionHref && (
        <Link href={actionHref} className="btn-ghost mt-5">
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
