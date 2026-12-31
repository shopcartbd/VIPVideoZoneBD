"use client";

import { useActionState } from "react";
import { ArrowDown, ArrowUp, Plus, Save, Trash2 } from "lucide-react";
import {
  deleteAdvertisementAction,
  reorderAdvertisementAction,
  saveAdvertisementAction,
  toggleAdvertisementAction,
  type ActionResult,
} from "@/lib/admin-actions";
import { AD_PLACEMENTS, AD_TYPES, getPlacementLabel } from "@/lib/admin-constants";
import type { Advertisement } from "@/lib/types";
import { Banner, Field, fieldClass, labelClass } from "@/components/admin-ui";

export function AdvertisementManager({
  advertisements,
}: {
  advertisements: Advertisement[];
}) {
  const [state, formAction, pending] = useActionState<ActionResult, FormData>(
    saveAdvertisementAction,
    {}
  );

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-gold-500/20 bg-ink-900 p-5 sm:p-6">
        <h2 className="font-display text-lg font-bold text-white">Add Advertisement</h2>
        <p className="mt-1 text-xs text-neutral-500">
          Paste your Adsterra (or other network) ad code below. It is rendered inside a
          sandboxed iframe on the public site.
        </p>
        {state.error && <div className="mt-4"><Banner tone="error" message={state.error} /></div>}

        <form action={formAction} className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field label="Ad Name *">
            <input name="name" required placeholder="e.g. Adsterra Homepage Banner" className={fieldClass} />
          </Field>
          <Field label="Placement *">
            <select name="placement" required className={fieldClass}>
              {AD_PLACEMENTS.map((placement) => (
                <option key={placement.value} value={placement.value}>{placement.label}</option>
              ))}
            </select>
          </Field>
          <Field label="Ad Type">
            <select name="ad_type" defaultValue="custom" className={fieldClass}>
              {AD_TYPES.map((type) => (
                <option key={type.value} value={type.value}>{type.label}</option>
              ))}
            </select>
          </Field>
          <Field label="Display Order" hint="Lower numbers appear first; use arrows to reorder.">
            <input name="display_order" type="number" defaultValue={0} className={fieldClass} />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Ad Code / Adsterra Script *">
              <textarea
                name="ad_code"
                required
                rows={6}
                placeholder='<script async src="https://..."></script>&#10;<div id="container"></div>'
                className={fieldClass + " font-mono text-xs"}
              />
            </Field>
          </div>
          <div className="flex items-center sm:col-span-2">
            <label className="flex cursor-pointer items-center gap-3">
              <input type="checkbox" name="is_active" defaultChecked className="h-5 w-5 rounded accent-crimson-500" />
              <span className={labelClass + " mb-0"}>Enable (active) immediately</span>
            </label>
          </div>
          <div className="sm:col-span-2">
            <button type="submit" disabled={pending} className="btn-primary">
              <Plus className="h-4 w-4" /> {pending ? "Saving..." : "Add Advertisement"}
            </button>
          </div>
        </form>
      </div>

      <div className="rounded-xl border border-white/10 bg-ink-900 p-5 sm:p-6">
        <h2 className="mb-4 font-display text-lg font-bold text-white">
          Active &amp; Saved Ads ({advertisements.length})
        </h2>

        {advertisements.length === 0 ? (
          <p className="text-sm text-neutral-500">No advertisements configured yet.</p>
        ) : (
          <ul className="space-y-3">
            {advertisements.map((ad, index) => (
              <li key={ad.id} className="rounded-lg border border-white/10 bg-ink-950 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-white">{ad.name}</span>
                      <span className={`rounded border px-2 py-0.5 text-[10px] font-bold uppercase ${ad.is_active ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300" : "border-white/15 bg-white/5 text-neutral-400"}`}>
                        {ad.is_active ? "Active" : "Disabled"}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-neutral-400">
                      {getPlacementLabel(ad.placement)} · {ad.ad_type} · Order {ad.display_order}
                    </p>
                    <p className="mt-1 truncate font-mono text-[11px] text-neutral-600">
                      {ad.ad_code?.slice(0, 120)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <form action={reorderAdvertisementAction}>
                      <input type="hidden" name="id" value={ad.id} />
                      <input type="hidden" name="direction" value="up" />
                      <button
                        type="submit"
                        disabled={index === 0}
                        className="rounded-md border border-white/10 bg-white/5 p-2 text-neutral-300 hover:text-gold-300 disabled:opacity-30"
                        aria-label={`Move ${ad.name} up`}
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                    </form>
                    <form action={reorderAdvertisementAction}>
                      <input type="hidden" name="id" value={ad.id} />
                      <input type="hidden" name="direction" value="down" />
                      <button
                        type="submit"
                        disabled={index === advertisements.length - 1}
                        className="rounded-md border border-white/10 bg-white/5 p-2 text-neutral-300 hover:text-gold-300 disabled:opacity-30"
                        aria-label={`Move ${ad.name} down`}
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                    </form>
                    <form action={toggleAdvertisementAction}>
                      <input type="hidden" name="id" value={ad.id} />
                      <input type="hidden" name="is_active" value={String(!ad.is_active)} />
                      <button type="submit" className="rounded-md border border-gold-500/30 bg-gold-500/10 px-2.5 py-2 text-[11px] font-bold text-gold-300 hover:bg-gold-500/20">
                        {ad.is_active ? "Disable" : "Enable"}
                      </button>
                    </form>
                    <form action={deleteAdvertisementAction}>
                      <input type="hidden" name="id" value={ad.id} />
                      <button
                        type="submit"
                        onClick={(e) => {
                          if (!confirm(`Delete ad "${ad.name}"?`)) e.preventDefault();
                        }}
                        className="rounded-md border border-crimson-500/25 bg-crimson-600/10 p-2 text-crimson-300 hover:bg-crimson-600/30"
                        aria-label={`Delete ${ad.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </form>
                  </div>
                </div>

                <details className="mt-3">
                  <summary className="cursor-pointer text-xs font-semibold text-neutral-400 hover:text-gold-300">
                    Edit ad code &amp; placement
                  </summary>
                  <form action={formAction} className="mt-3 grid gap-3 sm:grid-cols-2">
                    <input type="hidden" name="id" value={ad.id} />
                    <Field label="Name">
                      <input name="name" required defaultValue={ad.name} className={fieldClass} />
                    </Field>
                    <Field label="Placement">
                      <select name="placement" defaultValue={ad.placement} className={fieldClass}>
                        {AD_PLACEMENTS.map((placement) => (
                          <option key={placement.value} value={placement.value}>{placement.label}</option>
                        ))}
                      </select>
                    </Field>
                    <Field label="Ad Type">
                      <select name="ad_type" defaultValue={ad.ad_type} className={fieldClass}>
                        {AD_TYPES.map((type) => (
                          <option key={type.value} value={type.value}>{type.label}</option>
                        ))}
                      </select>
                    </Field>
                    <Field label="Display Order">
                      <input name="display_order" type="number" defaultValue={ad.display_order} className={fieldClass} />
                    </Field>
                    <div className="sm:col-span-2">
                      <Field label="Ad Code">
                        <textarea name="ad_code" required rows={5} defaultValue={ad.ad_code ?? ""} className={fieldClass + " font-mono text-xs"} />
                      </Field>
                    </div>
                    <div className="flex items-center gap-4 sm:col-span-2">
                      <label className="flex cursor-pointer items-center gap-2 text-xs text-neutral-300">
                        <input type="checkbox" name="is_active" defaultChecked={ad.is_active} className="h-4 w-4 accent-crimson-500" />
                        Active
                      </label>
                      <button type="submit" disabled={pending} className="btn-gold text-xs">
                        <Save className="h-3.5 w-3.5" /> Save Changes
                      </button>
                    </div>
                  </form>
                </details>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
