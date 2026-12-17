-- Migration 002: Add active/inactive status to brands and index for public brand queries
-- Run this manually in Supabase SQL Editor on your existing database.

begin;

alter table public.brands
  add column if not exists is_active boolean not null default true;

create index if not exists idx_brands_active_order
  on public.brands (is_active, display_order, name);

drop policy if exists "Public read brands" on public.brands;
create policy "Public read brands"
  on public.brands for select
  using (is_active = true or public.is_owner());

commit;
