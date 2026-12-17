-- Migration 003: Enforce original_price >= selling_price at the database level
-- Run this manually in Supabase SQL Editor on your existing database.

begin;

alter table public.products
  drop constraint if exists products_original_price_gte_selling;

alter table public.products
  add constraint products_original_price_gte_selling
  check (original_price is null or original_price >= selling_price);

commit;
