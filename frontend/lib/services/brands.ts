import { createClient } from "@/lib/supabase/client";
import { adminFetch } from "@/lib/api-client";
import { DEV_BRANDS, DEV_PRODUCTS } from "@/lib/dev-fallback";
import type { Brand } from "@/types/database";

export async function getBrands(featuredOnly = false): Promise<Brand[]> {
  const supabase = createClient();

  if (!supabase) {
    const list = featuredOnly
      ? DEV_BRANDS.filter((b) => b.is_featured)
      : DEV_BRANDS;
    return list.map((b) => ({
      ...b,
      product_count: DEV_PRODUCTS.filter(
        (p) => p.brand_id === b.id && p.status === "available"
      ).length,
    }));
  }

  let query = supabase
    .from("brands")
    .select("*")
    .order("display_order", { ascending: true })
    .order("name", { ascending: true });

  if (featuredOnly) {
    query = query.eq("is_featured", true);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);

  const { data: counts } = await supabase
    .from("products")
    .select("brand_id, status")
    .eq("status", "available");

  const countMap = new Map<string, number>();
  for (const row of counts ?? []) {
    countMap.set(row.brand_id, (countMap.get(row.brand_id) ?? 0) + 1);
  }

  return (data as Brand[]).map((b) => ({
    ...b,
    product_count: countMap.get(b.id) ?? 0,
  }));
}

export async function getBrandBySlug(slug: string): Promise<Brand | null> {
  const supabase = createClient();

  if (!supabase) {
    return DEV_BRANDS.find((b) => b.slug === slug && b.is_active) ?? null;
  }

  const { data, error } = await supabase
    .from("brands")
    .select("*")
    .eq("slug", slug)
    .single();

  if (error || !data) return null;
  return data as Brand;
}

export interface SaveBrandInput {
  name: string;
  tagline: string | null;
  description: string | null;
  logo_url: string | null;
  is_featured: boolean;
  is_active?: boolean;
  display_order: number;
}

export async function createBrand(input: SaveBrandInput): Promise<Brand> {
  const res = await adminFetch("/api/admin/brands", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const payload = await res.json();
  if (!res.ok) throw new Error(payload.error ?? "Failed to create brand.");
  return payload.brand as Brand;
}

export async function updateBrand(
  id: string,
  input: SaveBrandInput
): Promise<Brand> {
  const res = await adminFetch(`/api/admin/brands/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const payload = await res.json();
  if (!res.ok) throw new Error(payload.error ?? "Failed to update brand.");
  return payload.brand as Brand;
}

export async function deleteBrand(id: string): Promise<void> {
  const res = await adminFetch(`/api/admin/brands/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
  const payload = await res.json();
  if (!res.ok) throw new Error(payload.error ?? "Failed to delete brand.");
}
