-- ============================================================================
-- VIPVideoZoneBD — sample catalogue (optional)
-- ============================================================================
-- These four titles exist so the public design can be reviewed with real
-- artwork. They are ordinary published rows: edit or delete them from
-- Admin → Movies / Series, or run the DELETE block at the bottom.
--
-- Artwork is self-hosted under `public/samples/` (served by Vercel's CDN).
-- Streams point at public test files, so playback works before you add your
-- own authorized hosting links.
--
-- Safe to re-run: every insert uses ON CONFLICT DO NOTHING.
-- ============================================================================

insert into public.movies
  (title, slug, description, poster_url, backdrop_url, category_id, language,
   genre, release_year, quality, file_size, external_video_url,
   external_download_url, status, featured)
values
  ('Shadows of Dhaka', 'shadows-of-dhaka',
   'A missing case file resurfaces in the old quarters of Dhaka and a determined investigator follows a trail of silence through rain-soaked streets, where every witness has a reason to stay quiet.',
   'https://vip-video-zone-bd.vercel.app/samples/poster-shadows-of-dhaka.jpg',
   'https://vip-video-zone-bd.vercel.app/samples/backdrop-dhaka-dusk.jpg',
   (select id from public.categories where slug = 'thriller'),
   'Bangla', 'Thriller, Crime', 2026, '4K UHD', '2.4 GB',
   'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
   'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
   'published', true),
  ('Monsoon Line', 'monsoon-line',
   'Two strangers share the last bench of a night train delayed by the monsoon and end up rewriting what they thought they knew about leaving home.',
   'https://vip-video-zone-bd.vercel.app/samples/poster-monsoon-line.jpg',
   null,
   (select id from public.categories where slug = 'drama'),
   'Bangla', 'Drama', 2025, '1080p', '1.6 GB',
   'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
   'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
   'published', false),
  ('Neon Bazaar', 'neon-bazaar',
   'A courier with one night to clear a debt runs the glowing back streets of a night market where the fastest rider wins and nobody asks questions.',
   'https://vip-video-zone-bd.vercel.app/samples/poster-neon-bazaar.jpg',
   null,
   (select id from public.categories where slug = 'action'),
   'Hindi', 'Action, Thriller', 2026, '720p', '950 MB',
   'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
   'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
   'published', true)
on conflict (slug) do nothing;

insert into public.series (title, slug, description, poster_url, language, genre, release_year, status)
values ('The River City Chronicles', 'river-city-chronicles',
  'Three generations of a family tied to the river port, where every alliance comes with a debt and every silence is worth money.',
  'https://vip-video-zone-bd.vercel.app/samples/poster-river-city.jpg',
  'Bangla', 'Drama, Crime', 2026, 'published')
on conflict (slug) do nothing;

with s as (
  select id from public.series where slug = 'river-city-chronicles'
), sea as (
  insert into public.seasons (series_id, season_number, title)
  select id, 1, 'Season 1' from s
  on conflict (series_id, season_number) do nothing
  returning id, series_id
)
insert into public.episodes
  (series_id, season_id, episode_number, title, description, thumbnail_url,
   duration, external_video_url, external_download_url, status)
select sea.series_id, sea.id, v.n, v.title, v.descr,
       'https://vip-video-zone-bd.vercel.app/samples/poster-river-city.jpg',
       v.dur, v.video, v.video, 'published'
from sea, (values
  (1, 'The Bank', 'A cargo boat docks without papers and the family ledger changes overnight.', '42 min', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'),
  (2, 'Low Tide', 'An old debt resurfaces when the water drops and the wreck is exposed.', '38 min', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4'),
  (3, 'Crossing', 'Two brothers take different boats and only one comes back before dawn.', '45 min', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4')
) as v(n, title, descr, dur, video)
on conflict do nothing;

-- ----------------------------------------------------------------------------
-- Remove every sample title again (artwork files can stay, they are harmless)
-- ----------------------------------------------------------------------------
-- delete from public.episodes where series_id in (select id from public.series where slug = 'river-city-chronicles');
-- delete from public.seasons  where series_id in (select id from public.series where slug = 'river-city-chronicles');
-- delete from public.series   where slug = 'river-city-chronicles';
-- delete from public.movies   where slug in ('shadows-of-dhaka', 'monsoon-line', 'neon-bazaar');
