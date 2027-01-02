"use client";

import { useEffect, useState } from "react";
import { ShieldAlert } from "lucide-react";
import { AdminShell } from "@/components/admin-shell";
import { getCurrentProfile, type Profile } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { PageLoading } from "@/components/page-states";

/**
 * Client-side gate for the admin UI (static hosting has no server middleware).
 *
 * This only decides what the interface shows. Every write is still rejected by
 * Postgres RLS unless the signed-in user has `profiles.role = 'admin'`, and all
 * reads of drafts/other rows are limited by the same policies — so the real
 * access control lives in the database, not in this component.
 */
export default function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [state, setState] = useState<"loading" | "admin" | "denied">("loading");

  useEffect(() => {
    let active = true;

    if (!isSupabaseConfigured()) {
      setState("denied");
      return;
    }

    getCurrentProfile()
      .then((row) => {
        if (!active) return;
        if (row?.role === "admin") {
          setProfile(row);
          setState("admin");
        } else {
          setState("denied");
          window.location.replace("/admin/login/");
        }
      })
      .catch(() => {
        if (active) {
          setState("denied");
          window.location.replace("/admin/login/");
        }
      });

    return () => {
      active = false;
    };
  }, []);

  if (state === "loading") return <PageLoading label="Checking administrator access…" />;

  if (state === "denied" || !profile) {
    return (
      <div className="container-page flex min-h-[50vh] flex-col items-center justify-center gap-3 py-16 text-center">
        <ShieldAlert className="h-8 w-8 text-gold-400" />
        <h1 className="font-display text-xl font-semibold text-white">Administrator access required</h1>
        <p className="max-w-sm text-sm text-neutral-400">
          Sign in with an account whose profile role is <code className="text-neutral-200">admin</code>.
        </p>
        <a href="/admin/login/" className="btn-primary mt-2 text-xs">
          Go to admin login
        </a>
      </div>
    );
  }

  return <AdminShell email={profile.email}>{children}</AdminShell>;
}
