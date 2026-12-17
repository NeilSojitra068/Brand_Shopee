-- Brand Shopee Supabase PostgreSQL Schema & RLS Policies
-- Run this in your Supabase SQL Editor to provision all tables, indexes, storage bucket, and RLS policies.
-- Authentication model:
--   - Customers: Public access (no login, no signup, local browser wishlist)
--   - Owner: Single email + password account via Supabase Auth

create extension if not exists "pgcrypto";

-- 1. Profiles (Owner authorization linked to auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text,
  email text,
  role text not null default 'customer' check (role in ('customer', 'owner')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Enforce at most ONE owner account at the database level
create unique index if not exists idx_profiles_single_owner
  on public.profiles (role)
  where role = 'owner';

-- 2. Brands
create table if not exists public.brands (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  tagline text,
  description text,
  logo_url text,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  display_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Products
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  brand_id uuid not null references public.brands(id) on delete restrict,
  selling_price numeric(10, 2) not null check (selling_price >= 0),
  original_price numeric(10, 2) check (original_price is null or original_price >= selling_price),
  description text,
  fabric text,
  colour text,
  style text,
  collection text,
  status text not null default 'available' check (status in ('available', 'sold', 'hidden', 'draft')),
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Product Images
create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  image_url text not null,
  storage_path text,
  is_cover boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- 5. Product Sizes (XS, S, M, L, XL, XXL, XXXL with independent bust & availability)
create table if not exists public.product_sizes (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  size text not null check (size in ('XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL')),
  bust_inches numeric(4, 1) not null check (bust_inches > 0),
  is_available boolean not null default true,
  unique (product_id, size)
);

-- 6. Promotions / Offers
create table if not exists public.promotions (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  badge_text text,
  image_url text,
  link_url text,
  start_date timestamptz,
  end_date timestamptz,
  status text not null default 'draft' check (status in ('draft', 'published', 'inactive')),
  is_banner boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 7. Store Settings (Single Row)
create table if not exists public.store_settings (
  id int primary key default 1 check (id = 1),
  store_name text not null default 'Brand Shopee',
  tagline text default 'Women''s Ethnic Wear Boutique · Browse Online, Shop In Store',
  address text not null default '',
  phone text not null default '',
  whatsapp_number text not null default '',
  whatsapp_community_url text not null default '',
  instagram_url text not null default '',
  google_maps_url text not null default '',
  opening_time text not null default '10:30 AM',
  closing_time text not null default '8:30 PM',
  working_days text not null default 'Tue – Sun',
  weekly_holiday text not null default 'Monday',
  logo_url text,
  store_image_url text,
  updated_at timestamptz not null default now()
);

insert into public.store_settings (id) values (1) on conflict (id) do nothing;

-- Performance Indexes
create index if not exists idx_brands_active_order
  on public.brands (is_active, display_order, name);

create index if not exists idx_products_brand_id
  on public.products (brand_id);

create index if not exists idx_products_status
  on public.products (status);

create index if not exists idx_products_created_at
  on public.products (created_at desc);

create index if not exists idx_product_images_product_sort
  on public.product_images (product_id, sort_order);

create index if not exists idx_product_sizes_product_id
  on public.product_sizes (product_id);

create index if not exists idx_promotions_status_dates
  on public.promotions (status, start_date, end_date);

-- Helper: Check if current user is owner (hardened search_path)
create or replace function public.is_owner()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid() and role = 'owner'
  );
$$;

-- Helper: Read current user's role without recursive RLS evaluation
create or replace function public.current_user_role()
returns text
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select role
  from public.profiles
  where id = auth.uid();
$$;

-- Trigger: Protect immutable/verified profile columns from non-owner API updates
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

drop trigger if exists trg_protect_profile_fields on public.profiles;
create trigger trg_protect_profile_fields
  before update on public.profiles
  for each row execute function public.protect_profile_fields();

-- Trigger: auto-create profile on auth.users insert and sync verified phone/email on update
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

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

drop trigger if exists on_auth_user_verified_contact_updated on auth.users;
create trigger on_auth_user_verified_contact_updated
  after update of phone, email, phone_confirmed_at, email_confirmed_at on auth.users
  for each row execute function public.handle_new_user();

-- Enable RLS on all tables
alter table public.profiles enable row level security;
alter table public.brands enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.product_sizes enable row level security;
alter table public.promotions enable row level security;
alter table public.store_settings enable row level security;

-- RLS Policies: Profiles
drop policy if exists "Users view own profile" on public.profiles;
create policy "Users view own profile"
  on public.profiles for select
  using (auth.uid() = id or public.is_owner());

drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile"
  on public.profiles for update
  using (auth.uid() = id or public.is_owner())
  with check (
    (auth.uid() = id and role = public.current_user_role())
    or public.is_owner()
  );

-- RLS Policies: Brands
drop policy if exists "Public read brands" on public.brands;
create policy "Public read brands"
  on public.brands for select
  using (is_active = true or public.is_owner());

drop policy if exists "Owner manage brands" on public.brands;
create policy "Owner manage brands"
  on public.brands for all
  using (public.is_owner())
  with check (public.is_owner());

-- RLS Policies: Products
drop policy if exists "Public read available products" on public.products;
create policy "Public read available products"
  on public.products for select
  using (status = 'available' or public.is_owner());

drop policy if exists "Owner manage products" on public.products;
create policy "Owner manage products"
  on public.products for all
  using (public.is_owner())
  with check (public.is_owner());

-- RLS Policies: Product Images
drop policy if exists "Public read product images" on public.product_images;
create policy "Public read product images"
  on public.product_images for select
  using (
    exists (
      select 1 from public.products p
      where p.id = product_id
        and (p.status = 'available' or public.is_owner())
    )
  );

drop policy if exists "Owner manage product images" on public.product_images;
create policy "Owner manage product images"
  on public.product_images for all
  using (public.is_owner())
  with check (public.is_owner());

-- RLS Policies: Product Sizes
drop policy if exists "Public read product sizes" on public.product_sizes;
create policy "Public read product sizes"
  on public.product_sizes for select
  using (
    exists (
      select 1 from public.products p
      where p.id = product_id
        and (p.status = 'available' or public.is_owner())
    )
  );

drop policy if exists "Owner manage product sizes" on public.product_sizes;
create policy "Owner manage product sizes"
  on public.product_sizes for all
  using (public.is_owner())
  with check (public.is_owner());

-- RLS Policies: Promotions
drop policy if exists "Public read active promotions" on public.promotions;
create policy "Public read active promotions"
  on public.promotions for select
  using (
    (
      status = 'published'
      and (start_date is null or start_date <= now())
      and (end_date is null or end_date >= now())
    )
    or public.is_owner()
  );

drop policy if exists "Owner manage promotions" on public.promotions;
create policy "Owner manage promotions"
  on public.promotions for all
  using (public.is_owner())
  with check (public.is_owner());

-- RLS Policies: Store Settings
drop policy if exists "Public read store settings" on public.store_settings;
create policy "Public read store settings"
  on public.store_settings for select
  using (true);

drop policy if exists "Owner manage store settings" on public.store_settings;
create policy "Owner manage store settings"
  on public.store_settings for all
  using (public.is_owner())
  with check (public.is_owner());

-- Storage bucket for product, brand, promotion & store images
insert into storage.buckets (id, name, public)
values ('brand-shopee-media', 'brand-shopee-media', true)
on conflict (id) do nothing;

drop policy if exists "Public read media" on storage.objects;
create policy "Public read media"
  on storage.objects for select
  using (bucket_id = 'brand-shopee-media');

drop policy if exists "Owner upload media" on storage.objects;
create policy "Owner upload media"
  on storage.objects for insert
  with check (bucket_id = 'brand-shopee-media' and public.is_owner());

drop policy if exists "Owner update media" on storage.objects;
create policy "Owner update media"
  on storage.objects for update
  using (bucket_id = 'brand-shopee-media' and public.is_owner())
  with check (bucket_id = 'brand-shopee-media' and public.is_owner());

drop policy if exists "Owner delete media" on storage.objects;
create policy "Owner delete media"
  on storage.objects for delete
  using (bucket_id = 'brand-shopee-media' and public.is_owner());
