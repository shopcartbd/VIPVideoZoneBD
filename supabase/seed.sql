-- ============================================================================
-- VIPVideoZoneBD — Seed data (optional)
-- ============================================================================
-- Run AFTER the initial migration, in Supabase Dashboard → SQL Editor.
-- Safe to re-run: inserts use `on conflict do nothing`.
-- ============================================================================

-- Default categories ---------------------------------------------------------
insert into public.categories (name, slug) values
  ('Action',     'action'),
  ('Adventure',  'adventure'),
  ('Animation',  'animation'),
  ('Comedy',     'comedy'),
  ('Crime',      'crime'),
  ('Drama',      'drama'),
  ('Horror',     'horror'),
  ('Romance',    'romance'),
  ('Sci-Fi',     'sci-fi'),
  ('Thriller',   'thriller')
on conflict (slug) do nothing;

-- Default public site settings ----------------------------------------------
insert into public.site_settings (setting_key, setting_value) values
  ('site_name',        'VIPVideoZoneBD'),
  ('site_tagline',     'Discover movies and series'),
  ('site_description', 'VIPVideoZoneBD — discover movies and series with posters, ratings, trailers and where to watch in Bangladesh.'),
  ('default_language', 'en'),
  ('ads_enabled',      'true'),
  ('download_ad_enabled',  'false'),
  ('download_ad_countdown', '10')
on conflict (setting_key) do nothing;

-- ============================================================================
-- Create the FIRST admin (do this AFTER creating the auth user in
-- Dashboard → Authentication → Users → Add user):
--
--   1. Authentication → Users → "Add user" → enter admin email + password
--      → check "Auto Confirm User" → Create user.
--   2. Copy the new user's UUID from the users list.
--   3. Run the statement below, replacing the placeholders:
--
-- insert into public.profiles (id, email, full_name, role)
-- values ('<AUTH_USER_UUID>', '<admin@example.com>', 'Site Admin', 'admin')
-- on conflict (id) do update set role = 'admin';
--
-- Until a profile with role = 'admin' exists, NOBODY can write to the
-- database through the app (RLS) — that is intentional and safe.
-- ============================================================================
