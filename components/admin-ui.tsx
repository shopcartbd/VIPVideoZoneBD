import Link from "next/link";
import type { ReactNode } from "react";

export function AdminPageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-white sm:text-3xl">{title}</h1>
        {description && <p className="mt-1 text-sm text-neutral-400">{description}</p>}
        <span className="accent-line" />
      </div>
      {action}
    </div>
  );
}

export function AdminCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-xl border border-white/10 bg-ink-900 p-5 sm:p-6 ${className}`}
    >
      {children}
    </div>
  );
}

export function AdminNotice({ searchParams }: { searchParams: Record<string, string | undefined> }) {
  if (searchParams.saved) {
    return <Banner tone="success" message="Saved successfully." />;
  }
  if (searchParams.deleted) {
    return <Banner tone="success" message="Deleted successfully." />;
  }
  if (searchParams.updated) {
    return <Banner tone="success" message="Updated successfully." />;
  }
  return null;
}

export function Banner({ tone, message }: { tone: "success" | "error"; message: string }) {
  return (
    <div
      role="status"
      className={`mb-5 rounded-lg border px-4 py-3 text-sm font-medium ${
        tone === "success"
          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
          : "border-crimson-500/30 bg-crimson-600/15 text-crimson-300"
      }`}
    >
      {message}
    </div>
  );
}

export function EmptyState({ message, href, linkLabel }: { message: string; href?: string; linkLabel?: string }) {
  return (
    <div className="rounded-xl border border-dashed border-white/15 bg-white/[0.02] px-6 py-12 text-center">
      <p className="text-sm text-neutral-400">{message}</p>
      {href && linkLabel && (
        <Link href={href} className="btn-primary mt-4 text-xs">
          {linkLabel}
        </Link>
      )}
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    published: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
    draft: "border-gold-500/30 bg-gold-500/10 text-gold-300",
    archived: "border-white/15 bg-white/5 text-neutral-400",
  };
  return (
    <span
      className={`inline-flex rounded-md border px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide ${
        styles[status] ?? styles.draft
      }`}
    >
      {status}
    </span>
  );
}

/* Shared form field styles for admin forms */
export const fieldClass =
  "w-full rounded-lg border border-white/15 bg-ink-950 px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-600 outline-none transition-all focus:border-gold-500/60 focus:ring-2 focus:ring-crimson-500/20";

export const labelClass = "mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-300";

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className={labelClass}>{label}</span>
      {children}
      {hint && <span className="mt-1 block text-[11px] text-neutral-500">{hint}</span>}
    </label>
  );
}
