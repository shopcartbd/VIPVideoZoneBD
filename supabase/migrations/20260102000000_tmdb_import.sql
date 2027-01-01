-- TMDB import support + official/legal watch link.
--
-- Run this ONCE in the Supabase SQL Editor (Dashboard > SQL Editor > New
-- query > paste > Run). It only ADDS nullable columns and indexes; existing
-- rows and policies are untouched. The site code degrades gracefully before
-- this is run (imports still work, just without tmdb_id dedupe / saved
-- official link), but running it enables proper "already imported" checks.
--
-- official_watch_url is for OFFICIAL / legal watch pages only (an official
-- streaming platform page, official YouTube channel, or content the site
-- owner owns or has rights to). It is shown publicly as "Watch officially".

alter table public.movies
  add column if not exists tmdb_id bigint,
  add column if not exists tmdb_rating numeric(3, 1),
  add column if not exists official_watch_url text;

alter table public.series
  add column if not exists tmdb_id bigint,
  add column if not exists tmdb_rating numeric(3, 1),
  add column if not exists official_watch_url text;

-- One catalog entry per TMDB title (rows without a tmdb_id are unaffected).
create unique index if not exists movies_tmdb_id_unique
  on public.movies (tmdb_id)
  where tmdb_id is not null;

create unique index if not exists series_tmdb_id_unique
  on public.series (tmdb_id)
  where tmdb_id is not null;
