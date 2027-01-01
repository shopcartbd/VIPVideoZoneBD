-- ============================================================================
-- VIPVideoZoneBD — sample/demo catalogue: REMOVED
-- ============================================================================
-- The four sample titles that shipped for design review (Shadows of Dhaka,
-- Monsoon Line, Neon Bazaar, The River City Chronicles) are demo content and
-- must not appear on the public site. The app already filters these slugs out
-- of every public query (lib/data.ts); run this once in Supabase Dashboard ->
-- SQL Editor to delete the rows themselves. Safe to re-run.
-- ============================================================================

delete from public.episodes
 where series_id in (select id from public.series where slug = 'river-city-chronicles');
delete from public.seasons
 where series_id in (select id from public.series where slug = 'river-city-chronicles');
delete from public.series where slug = 'river-city-chronicles';
delete from public.movies
 where slug in ('shadows-of-dhaka', 'monsoon-line', 'neon-bazaar');
