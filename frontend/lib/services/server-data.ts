import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  DEV_BRANDS,
  DEV_PRODUCTS,
  DEV_PROMOTIONS,
  DEV_STORE_SETTINGS,
} from "@/lib/dev-fallback";
import type { Brand, Product, Promotion, StoreSettings } from "@/types/database";

export async function getServerStoreSettings(): Promise<StoreSettings> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return DEV_STORE_SETTINGS;

  const { data, error } = await supabase
    .from("store_settings")
    .select("*")
    .eq("id", 1)
    .single();

  if (error || !data) return DEV_STORE_SETTINGS;
  return data as StoreSettings;
}

export async function getServerActivePromotions(): Promise<Promotion[]> {
  const supabase = await createServerSupabaseClient();
  const now = new Date();

  const filterActive = (list: Promotion[]) =>
    list.filter((p) => {
      if (p.status !== "published") return false;
      if (p.start_date && new Date(p.start_date) > now) return false;
      if (p.end_date && new Date(p.end_date) < now) return false;
      return true;
    });

  if (!supabase) return filterActive(DEV_PROMOTIONS);

  const { data, error } = await supabase
    .from("promotions")
    .select("*")
    .eq("status", "published")
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return filterActive(data as Promotion[]);
}

export async function getServerBrands(): Promise<Brand[]> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return DEV_BRANDS;

  const { data, error } = await supabase
    .from("brands")
    .select("*")
    .eq("is_active", true)
    .order("display_order", { ascending: true })
    .order("name", { ascending: true });

  if (error || !data) return [];
  return data as Brand[];
}

export async function getServerAvailableProducts(): Promise<Product[]> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return DEV_PRODUCTS.filter((p) => p.status === "available");

  const { data, error } = await supabase
    .from("products")
    .select(
      `
      *,
      brand:brands(*),
      images:product_images(*),
      sizes:product_sizes(*)
    `
    )
    .eq("status", "available")
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return (data as Product[])
    .filter((p) => p.brand && p.brand.is_active !== false)
    .map((p) => ({
      ...p,
      images: [...(p.images ?? [])].sort((a, b) => {
        if (a.is_cover !== b.is_cover) return a.is_cover ? -1 : 1;
        return a.sort_order - b.sort_order;
      }),
    }));
}
