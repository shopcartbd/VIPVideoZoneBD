"use client";

import Link from "next/link";
import { Loader2, TriangleAlert } from "lucide-react";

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
