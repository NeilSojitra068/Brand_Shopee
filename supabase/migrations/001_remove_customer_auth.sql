-- Safe Migration: Remove obsolete customer-authentication & wishlist database objects
-- Only run this manually in Supabase SQL Editor if you previously executed an older schema
-- that included public.wishlists, public.accept_terms(), or terms_accepted_* columns.
-- For a brand-new Supabase project, run supabase/schema.sql instead.
--
-- Preserves:
--   - Existing owner account and owner role in public.profiles
--   - All products, brands, product_images, product_sizes, promotions, and store_settings
--   - All RLS and Storage security policies

begin;

-- 1. Update protect_profile_fields() BEFORE dropping columns so no trigger references
--    terms_accepted_version or terms_accepted_at.
create or replace function public.protect_profile_fields()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  bypass text;
begin
  new.updated_at := now();

  -- Allow trusted DB triggers, service_role, SQL Editor, and the single owner
  if auth.uid() is null or public.is_owner() then
    return new;
  end if;

  bypass := current_setting('app.bypass_profile_protection', true);
  if bypass = 'on' then
    return new;
  end if;

  if new.role is distinct from old.role then
    raise exception 'Account role cannot be modified.';
  end if;

  if new.created_at is distinct from old.created_at then
    raise exception 'created_at cannot be modified.';
  end if;

  if new.phone is distinct from old.phone or new.email is distinct from old.email then
    raise exception 'Phone and email can only be updated through verified authentication flows.';
  end if;

  return new;
end;
$$;

-- 2. Update handle_new_user() BEFORE dropping columns, preserving verified contact sync.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_verified_phone text;
  v_verified_email text;
begin
  perform set_config('app.bypass_profile_protection', 'on', true);

  v_verified_phone := case
    when new.phone_confirmed_at is not null then new.phone
    else null
  end;

  v_verified_email := case
    when new.email_confirmed_at is not null then new.email
    else null
  end;

  insert into public.profiles (
    id,
    full_name,
    phone,
    email,
    role
  )
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    v_verified_phone,
    v_verified_email,
    'customer'
  )
  on conflict (id) do update
  set phone = coalesce(v_verified_phone, public.profiles.phone),
      email = coalesce(v_verified_email, public.profiles.email),
      updated_at = now();
  return new;
end;
$$;

-- 3. Ensure triggers remain bound cleanly to the updated functions
drop trigger if exists trg_protect_profile_fields on public.profiles;
create trigger trg_protect_profile_fields
  before update on public.profiles
  for each row execute function public.protect_profile_fields();

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

drop trigger if exists on_auth_user_verified_contact_updated on auth.users;
create trigger on_auth_user_verified_contact_updated
  after update of phone, email, phone_confirmed_at, email_confirmed_at on auth.users
  for each row execute function public.handle_new_user();

-- 4. Remove obsolete customer terms-acceptance RPC
drop function if exists public.accept_terms(text);

-- 5. Remove obsolete wishlist indexes, policy, and table (wishlists now use browser localStorage)
drop index if exists public.idx_wishlists_user_id;
drop index if exists public.idx_wishlists_product_id;

do $$
begin
  if to_regclass('public.wishlists') is not null then
    drop policy if exists "Users manage own wishlist" on public.wishlists;
    drop table public.wishlists;
  end if;
end;
$$;

-- 6. Remove obsolete customer terms-acceptance columns from profiles (no CASCADE)
alter table public.profiles
  drop column if exists terms_accepted_version,
  drop column if exists terms_accepted_at;

commit;
