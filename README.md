# VIPVideoZoneBD

Movies & series streaming site built with **Next.js (App Router) + TypeScript + Tailwind CSS + Supabase**.

> **Deployment:** the live site runs on **Vercel** (auto-deploy from `main`)
> at https://vip-video-zone-bd.vercel.app — see
> [DEPLOY_VERCEL_BN.md](./DEPLOY_VERCEL_BN.md).
> The app builds as a **static export**, which can also be uploaded to
> **Cloudflare Pages** as a ZIP ([DEPLOY_CLOUDFLARE_BN.md](./DEPLOY_CLOUDFLARE_BN.md)).
> Supabase is called from the browser and RLS is the security boundary.

> **Video hosting rule:** Videos are hosted on external authorized hosting
> services. The admin only pastes external video / download URLs
> (`external_video_url`, `external_download_url`). Video files are **never**
> uploaded to Supabase.

## Features

### Public website (Step 2)
- Homepage: sticky header with logo & search, featured slider, category filters,
  trending/latest movies (2-column mobile grid), popular series, responsive layout
- Movie detail: large poster, full metadata, HTML5 video player, Watch Now &
  Download buttons, related movies
- Series detail: poster, description, season selector, episode list with
  thumbnails, previous/next episode navigation and deep links (`?ep=N`)
- Responsive HTML5 player: external MP4/WebM, HLS (`.m3u8` via `hls.js`),
  approved embed providers (YouTube, Vimeo, Dailymotion), fullscreen, native
  controls, invalid/broken URL error handling
- Dark theme with red/gold accents, mobile-first design, smooth animations
- Footer with About, Contact, Privacy Policy and Terms pages

### Admin panel (Step 3)
- `/admin/login` — Supabase Auth sign-in, **admin role verified server-side**
  (non-admins are signed out and denied)
- All `/admin/*` routes protected by `app/admin/(protected)/layout.tsx` +
  `requireAdmin()` in every page and Server Action
- Dashboard: total movies, series, episodes, categories, download links, active ads
- Movie CRUD: title, description, poster/backdrop URL, category, language, genre,
  release year, quality, file size, external video URL, external download URL,
  featured toggle, publish/draft/archived
- Series CRUD with dynamic season & episode editor (thumbnails, durations,
  external video/download URLs, per-episode status)
- Category management (add, inline edit, delete)
- Advertisement management: Adsterra/custom ad codes, 8 placement slots,
  enable/disable, inline edit, reorder
- Download settings: enable/disable download interstitial ad + countdown duration

### Download flow (Step 4)
- Download buttons link to a **dedicated interstitial page**
  (`/download/movie/[slug]`, `/download/episode/[id]`) instead of downloading instantly
- The page shows the content summary, the ad configured for the
  `download_interstitial` slot (Adsterra or any network), and a genuine,
  wall-clock-driven countdown (default **10 s**, configurable in
  Admin → Download Settings)
- "Continue to Download" appears only after the countdown reaches zero, then
  opens the external download URL in a new tab
- No fake impressions and no forced clicks — the ad is simply displayed; the
  countdown is never paused or skipped by the ad
- **Sponsor step (two clicks):** the download button opens the sponsor / Adsterra
  direct link in a new tab first; after the visitor returns, the same button
  becomes **Download now** and opens the real external file. The link lives in
  `site_settings.download_ad_link` (Admin → Download Settings) — set it empty
  to remove the step without a redeploy. No pre-checked box, no auto-redirect
- If the download ad is disabled, the countdown is 0, or **no active ad exists
  for the slot**, the download link is offered immediately with no delay
- Pages are `noindex` and every external URL is validated as `http(s)`

> Until Supabase keys are configured (or while the database has no published
> content), the public site shows an honest "nothing published yet" empty
> state — there is no sample/demo catalog any more. The admin panel requires a configured
> Supabase project and an admin profile.

## Deployment architecture (Steps 5–6)

- **`next.config.js`** → `output: "export"`, `trailingSlash: true`,
  `images.unoptimized: true`
- **`vercel.json`** (primary host) → `trailingSlash` + `rewrites` that map
  `/movie/*`, `/series/*`, `/download/movie/*`, `/download/episode/*` to their
  pre-built shell pages, so pretty URLs work on Vercel
- **`wrangler.toml` + `public/_redirects`** (alternative host) → the same
  rewrites for Cloudflare Pages: `/movie/*` → `/movie/index.html`, etc.
  The shell page reads the slug from the URL and fetches the record from
  Supabase in the browser.
- **Data access is 100% client-side** (`lib/data.ts`, `lib/ads.ts`,
  `lib/admin-data.ts`, `lib/admin-actions.ts`) using the public anon key
- **Security** — a static site has no server, so the admin guard is a UI gate
  and the real enforcement is Postgres RLS (`is_admin()`); `service_role` is
  never used or shipped. `lib/supabase/server.ts` / `admin.ts` / `middleware.ts`
  were removed for this reason.
- **Admin routes** that used dynamic segments now use query params so they can be
  pre-rendered: `/admin/movies/edit/?id=…`, `/admin/series/edit/?slug=…`

Build & package:

```bash
npm run build                 # → out/ (static site)
npm run package:out           # → vipvideozonebd-cloudflare-pages.zip (Cloudflare)
```

Vercel needs nothing extra: the Git repository is connected, so every push to
`main` builds and deploys automatically. Environment variables
(`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
`NEXT_PUBLIC_SITE_URL`) are set in Vercel → Settings → Environment Variables,
and they must be present **before** the build (they are baked into the export).

## Project structure

```
.
├── app/
│   ├── layout.tsx, globals.css, page.tsx   # Root layout & homepage
│   ├── movie/page.tsx                      # Movie detail shell (/movie/<slug>/)
│   ├── series/page.tsx                     # Series detail shell (/series/<slug>/)
│   ├── search/page.tsx                     # Catalog search
│   ├── download/movie/page.tsx             # Download interstitial shell
│   ├── download/episode/page.tsx           # Download interstitial shell
│   ├── about/, contact/, privacy/, terms/  # Footer info pages
│   ├── admin/login/page.tsx                # Supabase Auth admin login
│   ├── admin/(protected)/                  # Client-guarded admin routes (RLS enforced)
│   │   ├── layout.tsx, page.tsx            # Guard + dashboard
│   │   ├── movies/                         # List, new, edit?id=
│   │   ├── series/                         # List, new, edit?slug=
│   │   ├── categories/, advertisements/, settings/
│   └── not-found.tsx
├── components/
│   ├── admin/                              # Admin forms & managers
│   ├── site-header.tsx, site-footer.tsx, mobile-tab-bar.tsx   # Chrome / nav
│   ├── featured-slider.tsx, media-row.tsx, media-card.tsx     # Hero + carousels
│   ├── video-player.tsx, series-viewer.tsx, ad-slot.tsx
│   ├── download-gate.tsx, download-countdown.tsx   # Interstitial + real timer
│   ├── page-states.tsx                             # Skeletons + empty/error states
├── lib/
│   ├── auth.ts            # Browser auth helpers (getCurrentProfile, requireAdmin)
│   ├── admin-actions.ts   # Admin CRUD actions (client-side, role + RLS checked)
│   ├── admin-data.ts      # Inclusive catalog queries + dashboard stats
│   ├── data.ts            # Public published-content queries (RLS-safe)
│   ├── ads.ts             # Public active-ad queries
│   ├── download-settings.ts, admin-constants.ts
│   ├── utils.ts           # External video URL parsing, safe links, poster fallback
│   ├── use-async.ts       # client data hook + static-route path parsing
│   └── supabase/          # browser client + database types
├── next.config.js                          # Static export settings
├── vercel.json                             # Vercel rewrites (primary host)
├── wrangler.toml, public/_redirects        # Cloudflare Pages alternative
├── app/icon.svg, public/manifest.webmanifest          # Favicon + web manifest
├── supabase/
│   ├── migrations/20260101000000_initial_schema.sql   # Tables + indexes + RLS
│   ├── migrations/20260101010000_security_hardening.sql
│   └── seed.sql
├── .env.example
├── SUPABASE_SETUP_BN.md    # Supabase setup guide (Bengali)
├── DEPLOY_VERCEL_BN.md     # Vercel deployment guide (Bengali)
└── DEPLOY_CLOUDFLARE_BN.md # Cloudflare Pages guide (Bengali)
```

## Database tables

| Table | Purpose |
|---|---|
| `profiles` | Auth user profile (`role`: `admin` / `user`) |
| `categories` | Movie/series categories |
| `movies` | Movies with external video/download URLs |
| `series` | Series |
| `seasons` | Series seasons |
| `episodes` | Episodes with external video/download URLs |
| `advertisements` | Ad slots (`ad_code`, `placement`, `is_active`, `display_order`) |
| `site_settings` | Public key/value site configuration (download ad flags, countdown, sponsor link) |

**RLS model:** the public can read published content only
(`status = 'published'`, active ads); only `role = 'admin'` users can write.

## Supported video URL formats

| Format | Example | Playback |
|---|---|---|
| Direct MP4 / WebM | `https://cdn.example.com/movie.mp4` | Native HTML5 `<video>` |
| HLS | `https://cdn.example.com/master.m3u8` | `hls.js` (or native on Safari) |
| YouTube | `https://youtube.com/watch?v=...` / `youtu.be/...` | Approved embed iframe |
| Vimeo | `https://vimeo.com/123456` | Approved embed iframe |
| Dailymotion | `https://dailymotion.com/video/...` | Approved embed iframe |

## Ad placement slots

`home_top`, `home_mid`, `title_page`, `movie_page`, `series_page`,
`player_page`, `download_interstitial`, `footer`. Every active ad for a placement
is rendered inside its own sandboxed iframe, so an ad script cannot reach the
page's DOM or the Supabase session. Ads are only displayed — nothing auto-clicks
them and no impression is simulated.

**Sizing is automatic.** `AdSlot` reads `width`/`height` out of the snippet's
`atOptions` (e.g. a 160×300 banner stays 160×300 and is centred), and falls back
to a per-`ad_type` box for plain `<script src>` formats such as a social bar.
Frames are `loading="lazy"`, so ads never slow down the first paint.

**On/off switch:** `NEXT_PUBLIC_ADS_ENABLED` (`.env.production` / Vercel env).
It is a build-time flag, so toggling it needs a redeploy. The codes themselves
live in the `advertisements` table — add or edit them in Admin → Advertisements.

| Slot | Where it appears |
|---|---|
| `home_top` | Above the homepage content |
| `home_mid` | Between homepage sections (social bar) |
| `title_page` | TMDB title page — every movie/series poster click lands here |
| `movie_page` | Catalog movie detail page |
| `series_page` | Catalog series detail page |
| `player_page` | Directly above the video player |
| `download_interstitial` | Dedicated download page |
| `footer` | Footer of every page |

## Quick start

1. Follow [SUPABASE_SETUP_BN.md](./SUPABASE_SETUP_BN.md) to create the
   Supabase project, run the migration, and create the first admin user.
2. Copy `.env.example` to `.env.local` and fill in your Supabase **URL + anon key**.
3. Run:

```bash
npm install
npm run dev
```

Open http://localhost:3000 for the site and http://localhost:3000/admin/login
for the admin panel.

Deployment guides (Bengali):
[DEPLOY_VERCEL_BN.md](./DEPLOY_VERCEL_BN.md) — Vercel (live host, auto-deploy) ·
[DEPLOY_CLOUDFLARE_BN.md](./DEPLOY_CLOUDFLARE_BN.md) — Cloudflare Pages (ZIP).

## Security

- **No secrets in the browser.** Only the Supabase anon/publishable key ships
  (`NEXT_PUBLIC_*`); `service_role` is never referenced anywhere.
- **RLS is the real gate.** 8 tables, 18 policies; public reads are limited to
  published rows, writes require `profiles.role = 'admin'`.
- **Hardening migration** — `supabase/migrations/20260101010000_security_hardening.sql`:
  `anon` is read-only at the *grant* level, `TRUNCATE` is revoked from
  `authenticated` (RLS does not filter TRUNCATE), the profile-role trigger also
  fires on `INSERT` (no self-promotion to admin), and definer/trigger functions
  run with an empty `search_path`.
- **Headers** — `vercel.json` sets `X-Content-Type-Options`, `X-Frame-Options`,
  `Referrer-Policy`, `Permissions-Policy` everywhere, plus `noindex` and
  `no-store` for `/admin/*`. A strict CSP is intentionally omitted because ad
  snippets run in `srcdoc` iframes, which inherit the parent CSP.
- **Ad snippets are sandboxed** in an iframe (`allow-scripts` only) — they can
  never touch the page DOM or the admin session. No `dangerouslySetInnerHTML`
  and no `eval` anywhere in the app.
- **URL validation** (`isSafeHttpUrl`) rejects `javascript:`/`data:` links in
  video and download fields.
- **Dependency audit** — `npm audit` reports 0 vulnerabilities; `next`'s nested
  `postcss` 8.4.31 is overridden to 8.5.35 in `package.json` (`overrides`).
- **Known limits of a static site:** the download countdown is client-side (a
  determined user can extract the link) and the admin UI guard is cosmetic —
  both are backstopped by RLS, which is enforced in Postgres.

## Design system

Deliberately restrained so the site reads as product design rather than a
template:

| Token | Value |
|---|---|
| Surface | `#0A0B0E` page · `#101216` cards · hairline `rgba(255,255,255,.08)` |
| Accent | one crimson (`#E11D38`); gold is only used for "Top" badges |
| Radius | 14px cards, 10px buttons, pills for filters |
| Type | native system stack (no webfont request), 13–15px body, −0.02em display tracking |
| Motion | 150–200ms, `cubic-bezier(.22,1,.36,1)`; everything disabled under `prefers-reduced-motion` |

Layout building blocks live in `app/globals.css` (`btn-*`, `chip`, `card`,
`skeleton`, `hscroll`, `eyebrow`, `page-title`, `section-title`) and
`tailwind.config.ts`.

Rules the UI keeps to: no gradient text, no glow shadows, no blur orbs — depth
comes from hairline borders and one shadow token. Every page header uses
`page-title`, every section header uses `eyebrow` + `section-title`, and
headings get `text-wrap: balance` globally. The Romance collection keeps the
same system with a single rose accent line instead of its own visual language.

**Speed decisions**
- No webfonts, no icon packs beyond tree-shaken `lucide-react`, no CSS-in-JS.
- Posters render as plain `<img>` with `loading="lazy"` + `decoding="async"`.
- `hls.js` is dynamically imported only when a page actually plays an HLS stream.
- One shared advertisement request (60s cache in `lib/ads.ts`) instead of one per component.
- `<link rel="preconnect">` to the Supabase origin, ready before the first query.
- Skeleton placeholders instead of spinners, and `content-visibility: auto` on
  below-the-fold sections.

## Sample content

`supabase/sample_content.sql` inserts four titles (three movies + one series
with three episodes) so the UI can be reviewed with real artwork. Their posters
and backdrop are self-hosted in `public/samples/` — already resized and
compressed (≈550 KB total, 600×900 / 1600×900), so no external image CDN is
involved. Streams use public test files.

Delete them from Admin → Movies / Series, or run the commented `DELETE` block at
the end of that file.
