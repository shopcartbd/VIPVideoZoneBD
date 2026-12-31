"use client";

import { useActionState } from "react";
import { Lock, LogIn } from "lucide-react";
import { adminSignInAction, type ActionResult } from "@/lib/admin-actions";
import { Banner, Field, fieldClass } from "@/components/admin-ui";

export function AdminLoginForm() {
  const [state, formAction, pending] = useActionState<ActionResult, FormData>(
    adminSignInAction,
    {}
  );

  return (
    <form action={formAction} className="space-y-5">
      {state.error && <Banner tone="error" message={state.error} />}

      <Field label="Admin Email">
        <input
          type="email"
          name="email"
          required
          autoComplete="email"
          placeholder="admin@example.com"
          className={fieldClass}
        />
      </Field>

      <Field label="Password">
        <input
          type="password"
          name="password"
          required
          autoComplete="current-password"
          placeholder="••••••••"
          className={fieldClass}
        />
      </Field>

      <button type="submit" disabled={pending} className="btn-primary w-full py-3">
        {pending ? <Lock className="h-4 w-4 animate-pulse" /> : <LogIn className="h-4 w-4" />}
        {pending ? "Signing in..." : "Sign In to Admin Panel"}
      </button>
    </form>
  );
}
