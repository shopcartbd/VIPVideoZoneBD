import Link from "next/link";
import { Film } from "lucide-react";

export default function NotFound() {
  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center text-center">
      <Film className="h-14 w-14 text-crimson-500" />
      <p className="mt-6 font-display text-5xl font-extrabold text-gradient-gold">404</p>
      <h1 className="mt-2 font-display text-2xl font-bold text-white">Title not found</h1>
      <p className="mt-2 max-w-md text-sm text-neutral-400">
        The movie or series you&apos;re looking for may have been removed or its link has changed.
      </p>
      <Link href="/" className="btn-primary mt-6">
        Back to Home
      </Link>
    </div>
  );
}
