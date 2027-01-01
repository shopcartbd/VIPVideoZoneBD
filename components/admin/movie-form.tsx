"use client";

import Link from "next/link";
import { useActionState } from "react";
import { ArrowLeft, Save } from "lucide-react";
import { saveMovieAction, type ActionResult } from "@/lib/admin-actions";
import type { Category, MovieWithCategory } from "@/lib/types";
import { Banner, Field, fieldClass, labelClass } from "@/components/admin-ui";

export function MovieForm({
  movie,
  categories,
}: {
  movie?: MovieWithCategory | null;
  categories: Category[];
}) {
  const [state, formAction, pending] = useActionState<ActionResult, FormData>(
    saveMovieAction,
    {}
  );

  return (
    <form action={formAction} className="space-y-6">
      {movie && <input type="hidden" name="id" value={movie.id} />}
      {state.error && <Banner tone="error" message={state.error} />}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin/movies"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-400 hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to movies
        </Link>
        <button type="submit" disabled={pending} className="btn-primary">
          <Save className="h-4 w-4" /> {pending ? "Saving..." : movie ? "Update Movie" : "Add Movie"}
        </button>
      </div>

      <div className="rounded-card border border-white/10 bg-ink-900 p-5 sm:p-6">
        <h2 className="mb-5 font-display text-base font-bold text-white">Basic Information</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Title *">
            <input name="title" required defaultValue={movie?.title ?? ""} placeholder="e.g. Movie title" className={fieldClass} />
          </Field>
          <Field label="Slug (auto-generated if empty)" hint="Used in the public URL: /movie/your-slug">
            <input name="slug" defaultValue={movie?.slug ?? ""} placeholder="shadows-of-dhaka" className={fieldClass} />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Description">
              <textarea name="description" rows={4} defaultValue={movie?.description ?? ""} placeholder="Synopsis..." className={fieldClass} />
            </Field>
          </div>
          <Field label="Category">
            <select name="category_id" defaultValue={movie?.category_id ?? ""} className={fieldClass}>
              <option value="">— None —</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>{category.name}</option>
              ))}
            </select>
          </Field>
          <Field label="Language" hint="e.g. Bangla, Hindi, English">
            <input name="language" defaultValue={movie?.language ?? ""} placeholder="Bangla" className={fieldClass} />
          </Field>
          <Field label="Genre" hint="Comma-separated. Add Romance to show this title on the Romance page.">
            <input name="genre" list="genre-suggestions" defaultValue={movie?.genre ?? ""} placeholder="Romance, Drama" className={fieldClass} />
            <datalist id="genre-suggestions">
              {["Romance", "Drama", "Action", "Thriller", "Comedy", "Horror", "Crime"].map((g) => <option key={g} value={g} />)}
            </datalist>
          </Field>
          <Field label="Release Year *">
            <input name="release_year" type="number" min={1900} max={2100} required defaultValue={movie?.release_year ?? new Date().getFullYear()} className={fieldClass} />
          </Field>
          <Field label="Quality" hint="e.g. 4K UHD, 1080p HD, 720p">
            <input name="quality" defaultValue={movie?.quality ?? ""} placeholder="1080p HD" className={fieldClass} />
          </Field>
          <Field label="File Size" hint="e.g. 1.6 GB, 890 MB">
            <input name="file_size" defaultValue={movie?.file_size ?? ""} placeholder="1.6 GB" className={fieldClass} />
          </Field>
        </div>
      </div>

      <div className="rounded-card border border-white/10 bg-ink-900 p-5 sm:p-6">
        <h2 className="mb-1 font-display text-base font-bold text-white">Images (External URLs)</h2>
        <p className="mb-5 text-xs text-neutral-500">Paste direct https:// image links. No files are uploaded to Supabase.</p>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Poster URL">
            <input name="poster_url" type="url" defaultValue={movie?.poster_url ?? ""} placeholder="https://example.com/poster.jpg" className={fieldClass} />
          </Field>
          <Field label="Backdrop URL">
            <input name="backdrop_url" type="url" defaultValue={movie?.backdrop_url ?? ""} placeholder="https://example.com/backdrop.jpg" className={fieldClass} />
          </Field>
        </div>
      </div>

      <div className="rounded-card border border-gold-500/20 bg-ink-900 p-5 sm:p-6">
        <h2 className="mb-1 font-display text-base font-bold text-white">External Video &amp; Download Links</h2>
        <p className="mb-5 text-xs text-neutral-500">
          Supports MP4/WebM, HLS (.m3u8) or YouTube / Vimeo / Dailymotion links. Videos are hosted externally — never uploaded here.
        </p>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="External Video URL" hint="Plays in the public HTML5/video player">
            <input name="external_video_url" type="url" defaultValue={movie?.external_video_url ?? ""} placeholder="https://cdn.example.com/movie.mp4" className={fieldClass} />
          </Field>
          <Field label="External Download URL" hint="Shown on the Download button">
            <input name="external_download_url" type="url" defaultValue={movie?.external_download_url ?? ""} placeholder="https://cdn.example.com/movie-download.mp4" className={fieldClass} />
          </Field>
        </div>
      </div>

      <div className="rounded-card border border-emerald-500/20 bg-ink-900 p-5 sm:p-6">
        <h2 className="mb-1 font-display text-base font-bold text-white">Official / Legal Watch Link</h2>
        <p className="mb-5 text-xs text-neutral-500">
          Optional. Only an official platform page, an official channel (e.g. YouTube), or
          content you own or have rights to. Shown publicly as “Watch officially”.
          Do not add download links for copyrighted movies.
        </p>
        <Field label="Official Watch URL" hint="e.g. official streaming platform page for this title">
          <input name="official_watch_url" type="url" defaultValue={movie?.official_watch_url ?? ""} placeholder="https://official-platform.example/title" className={fieldClass} />
        </Field>
      </div>

      <div className="rounded-card border border-white/10 bg-ink-900 p-5 sm:p-6">
        <h2 className="mb-5 font-display text-base font-bold text-white">Publishing</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Status">
            <select name="status" defaultValue={movie?.status ?? "draft"} className={fieldClass}>
              <option value="published">Published (visible to public)</option>
              <option value="draft">Draft (admin only)</option>
              <option value="archived">Archived (hidden from public)</option>
            </select>
          </Field>
          <div className="flex items-end pb-2">
            <label className="flex cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                name="featured"
                defaultChecked={movie?.featured ?? false}
                className="h-5 w-5 rounded border-white/20 bg-ink-950 accent-crimson-500"
              />
              <span className={labelClass + " mb-0"}>Feature on homepage slider</span>
            </label>
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button type="submit" disabled={pending} className="btn-primary">
          <Save className="h-4 w-4" /> {pending ? "Saving..." : movie ? "Update Movie" : "Add Movie"}
        </button>
      </div>
    </form>
  );
}
