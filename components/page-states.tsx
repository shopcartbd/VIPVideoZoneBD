"use client";

import Link from "next/link";
import { Film, Loader2, TriangleAlert } from "lucide-react";

export function PageLoading({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="container-page flex min-h-[50vh] flex-col items-center justify-center gap-3 py-16">
      <Loader2 className="h-7 w-7 animate-spin text-gold-400" />
      <p className="text-sm text-neutral-400">{label}</p>
    </div>
  );
}

export function PageError({ message }: { message: string }) {
  return (
    <div className="container-page flex min-h-[50vh] flex-col items-center justify-center gap-3 py-16 text-center">
      <TriangleAlert className="h-8 w-8 text-crimson-400" />
      <h1 className="font-display text-xl font-bold text-white">Something went wrong</h1>
      <p className="max-w-md text-sm text-neutral-400">{message}</p>
      <Link href="/" className="btn-ghost mt-2 text-xs">
        Back to home
      </Link>
    </div>
  );
}

export function PageNotFound({ label = "Not found" }: { label?: string }) {
  return (
    <div className="container-page flex min-h-[50vh] flex-col items-center justify-center gap-3 py-16 text-center">
      <h1 className="font-display text-2xl font-extrabold text-white">{label}</h1>
      <p className="max-w-md text-sm text-neutral-400">
        This title may have been removed, unpublished, or the link is incorrect.
      </p>
      <Link href="/" className="btn-gold mt-2 text-xs">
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
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-white/5 px-6 py-16 text-center">
      <Film className="h-10 w-10 text-neutral-600" />
      <h2 className="mt-4 font-display text-xl font-bold text-white">{title}</h2>
      <p className="mt-2 max-w-md text-sm text-neutral-400">{message}</p>
      {actionLabel && actionHref && (
        <Link href={actionHref} className="btn-gold mt-5 text-xs">
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
