"use client";

import { useActionState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import { deleteCategoryAction, saveCategoryAction, type ActionResult } from "@/lib/admin-actions";
import type { Category } from "@/lib/types";
import { Banner, Field, fieldClass } from "@/components/admin-ui";

export function CategoryManager({ categories }: { categories: Category[] }) {
  const [state, formAction, pending] = useActionState<ActionResult, FormData>(
    saveCategoryAction,
    {}
  );

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-xl border border-white/10 bg-ink-900 p-5 sm:p-6">
        <h2 className="mb-5 font-display text-lg font-bold text-white">Add Category</h2>
        {state.error && <Banner tone="error" message={state.error} />}
        <form action={formAction} className="space-y-4">
          <Field label="Name *">
            <input name="name" required placeholder="e.g. Action" className={fieldClass} />
          </Field>
          <Field label="Slug (auto-generated if empty)">
            <input name="slug" placeholder="action" className={fieldClass} />
          </Field>
          <button type="submit" disabled={pending} className="btn-primary">
            <Plus className="h-4 w-4" /> {pending ? "Adding..." : "Add Category"}
          </button>
        </form>
      </div>

      <div className="rounded-xl border border-white/10 bg-ink-900 p-5 sm:p-6">
        <h2 className="mb-5 font-display text-lg font-bold text-white">
          Categories ({categories.length})
        </h2>
        {categories.length === 0 ? (
          <p className="text-sm text-neutral-500">No categories yet.</p>
        ) : (
          <ul className="space-y-2">
            {categories.map((category) => (
              <li
                key={category.id}
                className="flex items-center gap-2 rounded-lg border border-white/10 bg-ink-950 p-2"
              >
                <form action={formAction} className="flex flex-1 flex-wrap items-center gap-2">
                  <input type="hidden" name="id" value={category.id} />
                  <input
                    name="name"
                    defaultValue={category.name}
                    aria-label="Category name"
                    className="min-w-[100px] flex-1 rounded-md border border-white/10 bg-white/5 px-2.5 py-1.5 text-sm text-white outline-none focus:border-gold-500/50"
                  />
                  <input
                    name="slug"
                    defaultValue={category.slug}
                    aria-label="Category slug"
                    className="w-28 rounded-md border border-white/10 bg-white/5 px-2.5 py-1.5 text-sm text-neutral-300 outline-none focus:border-gold-500/50"
                  />
                  <button
                    type="submit"
                    disabled={pending}
                    className="rounded-md border border-gold-500/30 bg-gold-500/10 p-2 text-gold-300 hover:bg-gold-500/20"
                    aria-label={`Save ${category.name}`}
                  >
                    <Save className="h-3.5 w-3.5" />
                  </button>
                </form>
                <form action={deleteCategoryAction}>
                  <input type="hidden" name="id" value={category.id} />
                  <button
                    type="submit"
                    onClick={(e) => {
                      if (!confirm(`Delete category "${category.name}"?`)) e.preventDefault();
                    }}
                    className="rounded-md border border-crimson-500/25 bg-crimson-600/10 p-2 text-crimson-300 hover:bg-crimson-600/30"
                    aria-label={`Delete ${category.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
