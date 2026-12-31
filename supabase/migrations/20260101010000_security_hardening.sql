-- ============================================================================
-- VIPVideoZoneBD — Security hardening (applied 2026-12-31)
-- ============================================================================
-- Run AFTER 20260101000000_initial_schema.sql.
-- Safe to re-run: every statement is idempotent.
--
-- Why each step exists:
--   1. RLS decides *which rows* a role may touch, but grants decide whether it
--      may touch the table at all. Revoking write privileges from `anon`
--      (every anonymous visitor) means a future policy mistake cannot silently
--      open a public write path.
--   2. TRUNCATE is NOT filtered by Row Level Security at all. Without this
--      revoke, any signed-in user could empty a table while every policy still
--      looked correct. Nobody on the API side needs TRUNCATE.
--   3. The original `profiles_protect_role` trigger only fired on UPDATE, so a
--      non-admin could INSERT their own profile row with role = 'admin'.
--      It now fires on INSERT too and forces role = 'user' for non-admins.
--   4. SECURITY DEFINER / trigger functions run with the owner's privileges, so
--      they must not inherit a caller-controlled search_path.
-- ============================================================================

-- 1. Anonymous visitors are read-only --------------------------------------
revoke insert, update, delete, truncate on all tables in schema public from anon;

-- 2. TRUNCATE bypasses RLS — remove it from the API roles -------------------
revoke truncate on all tables in schema public from authenticated;

-- 3. Block role escalation on INSERT as well as UPDATE ----------------------
create or replace function public.protect_profile_role()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    -- A normal user may create their own profile, but never as an admin.
    if new.role is distinct from 'user' and not public.is_admin() then
      new.role := 'user';
    end if;
    return new;
  end if;

  if new.role is distinct from old.role and not public.is_admin() then
    raise exception 'Only admins can change the role field';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_protect_role on public.profiles;

create trigger profiles_protect_role
  before insert or update on public.profiles
  for each row execute function public.protect_profile_role();

-- 4. Harden function search paths -----------------------------------------
-- All object references inside these functions are schema-qualified
-- (`public.profiles`, `auth.uid()`), so an empty search_path is safe.
alter function public.is_admin() set search_path = '';
alter function public.set_updated_at() set search_path = '';

-- ============================================================================
-- Verify (expected: 0 / 0 / BEFORE INSERT OR UPDATE)
-- ============================================================================
-- select count(*) from information_schema.role_table_grants
--   where table_schema = 'public' and grantee = 'anon'
--     and privilege_type in ('INSERT', 'UPDATE', 'DELETE', 'TRUNCATE');
--
-- select count(*) from information_schema.role_table_grants
--   where table_schema = 'public' and grantee = 'authenticated'
--     and privilege_type = 'TRUNCATE';
--
-- select pg_get_triggerdef(oid) from pg_trigger
--   where tgname = 'profiles_protect_role';
