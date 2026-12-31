import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";

interface InfoPageProps {
  title: string;
  eyebrow: string;
  children: ReactNode;
}

export function InfoPage({ title, eyebrow, children }: InfoPageProps) {
  return (
    <div className="container-page py-8 sm:py-12">
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-2 text-xs font-medium text-neutral-400 transition-colors hover:text-gold-300"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to home
      </Link>
      <div className="mx-auto max-w-3xl">
        <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold-400">{eyebrow}</span>
        <h1 className="mt-2 font-display text-3xl font-extrabold text-white sm:text-4xl">
          {title}
        </h1>
        <span className="accent-line" />
        <div className="mt-8 space-y-6 rounded-2xl border border-white/10 bg-ink-900/70 p-6 text-sm leading-relaxed text-neutral-300 sm:p-8 sm:text-base">
          {children}
        </div>
      </div>
    </div>
  );
}
