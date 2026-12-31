"use client";

import { useEffect } from "react";
import { Crown, ShieldAlert } from "lucide-react";
import { AdminLoginForm } from "@/components/admin/login-form";
import { isCurrentUserAdmin, isSupabaseConfigured } from "@/lib/auth-config";

export default function AdminLoginPage() {
  const configured = isSupabaseConfigured();

  // Already signed in as an admin? Go straight to the dashboard.
  useEffect(() => {
    let active = true;
    isCurrentUserAdmin().then((admin) => {
      if (active && admin) window.location.replace("/admin/");
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md animate-slide-up rounded-2xl border border-white/10 bg-ink-900 p-7 shadow-2xl shadow-black/50 sm:p-9">
        <div className="text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-crimson-600 to-gold-500 shadow-glow">
            <Crown className="h-7 w-7 text-white" />
          </span>
          <h1 className="mt-5 font-display text-2xl font-extrabold text-white">
            VIPVideoZoneBD <span className="text-gradient-gold">Admin</span>
          </h1>
          <p className="mt-2 text-sm text-neutral-400">
            Sign in with your administrator account to manage content.
          </p>
        </div>

        {!configured ? (
          <div className="mt-8 rounded-lg border border-gold-500/30 bg-gold-500/10 p-4 text-sm text-gold-200">
            <p className="flex items-center gap-2 font-bold text-gold-300">
              <ShieldAlert className="h-4 w-4" /> Supabase is not configured
            </p>
            <p className="mt-2 text-xs leading-relaxed">
              Copy <code className="rounded bg-black/30 px-1">.env.example</code> to{" "}
              <code className="rounded bg-black/30 px-1">.env.local</code>, add your
              Supabase URL and keys, run the migration, and create an admin profile
              as described in{" "}
              <code className="rounded bg-black/30 px-1">SUPABASE_SETUP_BN.md</code>.
            </p>
          </div>
        ) : (
          <div className="mt-8">
            <AdminLoginForm />
          </div>
        )}

        <p className="mt-6 text-center text-xs text-neutral-500">
          Access is restricted to users with <code className="text-gold-400">role = &apos;admin&apos;</code>.
        </p>
      </div>
    </div>
  );
}
