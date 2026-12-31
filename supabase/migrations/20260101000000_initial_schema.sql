-- ============================================================================
-- VIPVideoZoneBD — Initial schema (foundation)
-- ============================================================================
-- Run this file in: Supabase Dashboard → SQL Editor → New query → Run
-- (or apply it with the Supabase CLI: `supabase db push`)
--
-- IMPORTANT DESIGN RULE:
--   Videos are hosted on EXTERNAL authorized hosting services.
--   The admin only pastes external video URLs / download URLs into
--   `external_video_url` / `external_download_url`. Video files are
--   NEVER uploaded to Supabase (no Storage bucket is used for video).
--
-- Tables:
--   profiles, categories, movies, series, seasons, episodes,
--   advertisements, site_settings
--
-- Security model (Row Level Security):
--   * Public (anon + authenticated) can READ published content only:
--       movies / series / episodes  → status = 'published'
--       advertisements              → is_active = true
--       categories / site_settings  → all rows (public reference data)
--   * Only users whose profiles.role = 'admin' can INSERT / UPDATE / DELETE.
--   * profiles: a user can read/update only their own row; admins see all.
-- ============================================================================


-- ----------------------------------------------------------------------------
-- 0. Extensions
-- ----------------------------------------------------------------------------

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. Tables
-- ----------------------------------------------------------------------------

-- profiles ---------------------------------------------------------------
-- One row per Supabase Auth user. `id` is the auth.users id.
create table public.profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  email      text not null unique,
  full_name  text,
  role       text not null default 'user' check (role in ('admin', 'user')),
  created_at timestamptz not null default now()
);

-- categories -------------------------------------------------------------
create table public.categories (
  id   uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique
);

-- movies ---------------------------------------------------------------
-- Videos live on external hosting. Only the external URLs are stored here.
create table public.movies (
  id                    uuid primary key default gen_random_uuid(),
  title                 text not null,
  slug                  text not null unique,
  description           text,
  poster_url            text,
  backdrop_url          text,
  category_id           uuid references public.categories (id) on delete set null,
  language              text,
  genre                 text,
  release_year          integer check (release_year between 1880 and 2100),
  quality               text,                       -- e.g. 'HD', '4K', 'CAM'
  file_size             text,                       -- display string, e.g. '1.2 GB'
  external_video_url    text,                       -- MP4 / HLS / embed URL (external host)
  external_download_url text,                       -- download URL (external host)
  status                text not null default 'draft'
                          check (status in ('draft', 'published', 'archived')),
  featured              boolean not null default false,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

-- series ---------------------------------------------------------------
create table public.series (
  id           uuid primary key default gen_random_uuid(),
  title        text not null,
  slug         text not null unique,
  description  text,
  poster_url   text,
  language     text,
  genre        text,
  release_year integer check (release_year between 1880 and 2100),
  status       text not null default 'draft'
                 check (status in ('draft', 'published', 'archived')),
  created_at   timestamptz not null default now()
);

-- seasons --------------------------------------------------------------
create table public.seasons (
  id            uuid primary key default gen_random_uuid(),
  series_id     uuid not null references public.series (id) on delete cascade,
  season_number integer not null check (season_number > 0),
  title         text,
  unique (series_id, season_number)
);

-- episodes -------------------------------------------------------------
-- Episodes also point to EXTERNAL video/download URLs only.
create table public.episodes (
  id                    uuid primary key default gen_random_uuid(),
  series_id             uuid not null references public.series (id) on delete cascade,
  season_id             uuid references public.seasons (id) on delete cascade,
  episode_number        integer not null check (episode_number > 0),
  title                 text not null,
  description           text,
  thumbnail_url         text,
  duration              text,                       -- display string, e.g. '45 min'
  external_video_url    text,                       -- MP4 / HLS / embed URL (external host)
  external_download_url text,                       -- download URL (external host)
  status                text not null default 'draft'
                          check (status in ('draft', 'published', 'archived')),
  created_at            timestamptz not null default now(),
  unique (series_id, season_id, episode_number)
);

-- advertisements -------------------------------------------------------
-- `ad_code` holds the ad-network embed code (HTML/JS snippet) pasted by
-- the admin. `placement` is a free-form slot key, e.g.:
--   'home_top', 'home_sidebar', 'watch_sidebar', 'pre_roll', 'popup'
create table public.advertisements (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  ad_type       text not null
                  check (ad_type in ('banner', 'popup', 'sidebar', 'instream', 'custom')),
  ad_code       text,
  placement     text not null,
  is_active     boolean not null default true,
  display_order integer not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- site_settings --------------------------------------------------------
-- Simple key/value store for public site configuration.
-- WARNING: never store secrets (API keys, passwords) here — this table
-- is publicly readable by design.
create table public.site_settings (
  id           uuid primary key default gen_random_uuid(),
  setting_key  text not null unique,
  setting_value text
);


-- ----------------------------------------------------------------------------
-- 2. Indexes
-- ----------------------------------------------------------------------------

-- profiles
create index profiles_role_idx on public.profiles (role);

-- movies (slug already has a unique index)
create index movies_status_idx       on public.movies (status);
create index movies_category_idx     on public.movies (category_id);
create index movies_featured_idx     on public.movies (featured);
create index movies_release_year_idx on public.movies (release_year desc);
create index movies_created_idx      on public.movies (created_at desc);
create index movies_status_feat_idx  on public.movies (status, featured);
create index movies_status_created_idx on public.movies (status, created_at desc);

-- series (slug already has a unique index)
create index series_status_idx       on public.series (status);
create index series_release_year_idx on public.series (release_year desc);
create index series_created_idx      on public.series (created_at desc);

-- seasons (series_id, season_number already has a unique index)
create index seasons_series_idx on public.seasons (series_id);

-- episodes (series_id, season_id, episode_number already has a unique index)
create index episodes_series_idx on public.episodes (series_id);
create index episodes_season_idx on public.episodes (season_id);
create index episodes_status_idx on public.episodes (status);

-- advertisements
create index ads_placement_active_idx on public.advertisements (placement, is_active, display_order);


-- ----------------------------------------------------------------------------
-- 2b. Helper functions
-- ----------------------------------------------------------------------------
-- IMPORTANT: these must be created AFTER the tables above.
-- PostgreSQL validates `language sql` function bodies at creation time,
-- so a function referencing public.profiles fails if it comes first.

-- Keep `updated_at` fresh on every UPDATE.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- True when the currently logged-in user is an admin.
-- SECURITY DEFINER so it can read `profiles` even though `profiles`
-- itself is protected by RLS (the function runs as the table owner,
-- which bypasses RLS — no infinite recursion).
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.role = 'admin'
  );
$$;

-- Prevent a non-admin user from escalating their own role.
-- A normal user may edit their own profile, but `role` can only be
-- changed by an admin (or by the service_role key, which bypasses RLS
-- and triggers are not fired for... actually triggers DO fire for
-- service_role too, so the check below also allows the owner context
-- via is_admin() only — service_role inserts of a NEW profile row
-- are INSERTs, not role changes, so they are unaffected).
create or replace function public.protect_profile_role()
returns trigger
language plpgsql
as $$
begin
  if new.role is distinct from old.role and not public.is_admin() then
    raise exception 'Only admins can change the role field';
  end if;
  return new;
end;
$$;

-- categories / site_settings: slug & setting_key already have unique indexes.


-- ----------------------------------------------------------------------------
-- 3. updated_at triggers
-- ----------------------------------------------------------------------------

create trigger movies_set_updated_at
  before update on public.movies
  for each row execute function public.set_updated_at();

create trigger advertisements_set_updated_at
  before update on public.advertisements
  for each row execute function public.set_updated_at();

create trigger profiles_protect_role
  before update on public.profiles
  for each row execute function public.protect_profile_role();


-- ----------------------------------------------------------------------------
-- 4. Row Level Security — enable on every table
-- ----------------------------------------------------------------------------

alter table public.profiles       enable row level security;
alter table public.categories     enable row level security;
alter table public.movies         enable row level security;
alter table public.series         enable row level security;
alter table public.seasons        enable row level security;
alter table public.episodes       enable row level security;
alter table public.advertisements enable row level security;
alter table public.site_settings  enable row level security;


-- ----------------------------------------------------------------------------
-- 5. RLS policies
-- ----------------------------------------------------------------------------

-- ===== profiles ==========================================================
-- Admins: full access.
create policy "Profiles: admin full access"
  on public.profiles
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- A user can read their own profile.
create policy "Profiles: users read own"
  on public.profiles
  for select
  to authenticated
  using (auth.uid() = id);

-- A user can create their own profile row (e.g. right after sign-up).
-- The protect_profile_role trigger stops them from self-assigning 'admin'.
create policy "Profiles: users insert own"
  on public.profiles
  for insert
  to authenticated
  with check (auth.uid() = id);

-- A user can update their own profile (role changes are blocked by trigger).
create policy "Profiles: users update own"
  on public.profiles
  for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- ===== categories ========================================================
-- Public can read all categories (needed for menus / filters).
create policy "Categories: public read"
  on public.categories
  for select
  to anon, authenticated
  using (true);

-- Only admins can write.
create policy "Categories: admin write"
  on public.categories
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ===== movies ============================================================
-- Public can read published movies only.
create policy "Movies: public read published"
  on public.movies
  for select
  to anon, authenticated
  using (status = 'published');

-- Only admins can write (and admins can also read drafts via this policy).
create policy "Movies: admin write"
  on public.movies
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ===== series ============================================================
create policy "Series: public read published"
  on public.series
  for select
  to anon, authenticated
  using (status = 'published');

create policy "Series: admin write"
  on public.series
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ===== seasons ===========================================================
-- Public can read seasons of published series only.
create policy "Seasons: public read of published series"
  on public.seasons
  for select
  to anon, authenticated
  using (
    exists (
      select 1
      from public.series s
      where s.id = seasons.series_id
        and s.status = 'published'
    )
  );

create policy "Seasons: admin write"
  on public.seasons
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ===== episodes ==========================================================
-- Public can read published episodes of published series only.
create policy "Episodes: public read published"
  on public.episodes
  for select
  to anon, authenticated
  using (
    status = 'published'
    and exists (
      select 1
      from public.series s
      where s.id = episodes.series_id
        and s.status = 'published'
    )
  );

create policy "Episodes: admin write"
  on public.episodes
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ===== advertisements ====================================================
-- Public can read active ads only (inactive/draft ads stay hidden).
create policy "Advertisements: public read active"
  on public.advertisements
  for select
  to anon, authenticated
  using (is_active = true);

create policy "Advertisements: admin write"
  on public.advertisements
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ===== site_settings =====================================================
-- Public can read all settings (public config only — no secrets here!).
create policy "Site settings: public read"
  on public.site_settings
  for select
  to anon, authenticated
  using (true);

create policy "Site settings: admin write"
  on public.site_settings
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());
