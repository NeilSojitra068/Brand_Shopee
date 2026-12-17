import { createClient } from "@/lib/supabase/client";
import { DEV_PRODUCTS } from "@/lib/dev-fallback";
import type { Product } from "@/types/database";

const WISHLIST_STORAGE_KEY = "brand_shopee_wishlist_ids";
export const WISHLIST_UPDATED_EVENT = "brandshopee:wishlist-updated";

function readStoredIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return Array.from(
      new Set(parsed.filter((id): id is string => typeof id === "string" && id.length > 0))
    );
  } catch {
    return [];
  }
}

function writeStoredIds(ids: string[]): string[] {
  const unique = Array.from(new Set(ids.filter(Boolean)));
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(unique));
      window.dispatchEvent(new CustomEvent(WISHLIST_UPDATED_EVENT, { detail: unique }));
    } catch {
      // Ignore storage quota or private-mode errors
    }
  }
  return unique;
}

export function getWishlistProductIds(): string[] {
  return readStoredIds();
}

export function isProductWishlisted(productId: string): boolean {
  return readStoredIds().includes(productId);
}

export function addToWishlist(productId: string): string[] {
  const current = readStoredIds();
  if (current.includes(productId)) return current;
  return writeStoredIds([productId, ...current]);
}

export function removeFromWishlist(productId: string): string[] {
  const current = readStoredIds();
  return writeStoredIds(current.filter((id) => id !== productId));
}

export async function getWishlistProducts(): Promise<Product[]> {
  const ids = readStoredIds();
  if (ids.length === 0) return [];

  const supabase = createClient();

  if (!supabase) {
    const available = DEV_PRODUCTS.filter(
      (p) => p.status === "available" && ids.includes(p.id)
    );
    const validIds = new Set(available.map((p) => p.id));
    if (validIds.size !== ids.length) {
      writeStoredIds(ids.filter((id) => validIds.has(id)));
    }
    return available;
  }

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
    .in("id", ids)
    .eq("status", "available");

  if (error) throw new Error(error.message);

  const products: Product[] = ((data ?? []) as Product[]).map((p) => ({
    ...p,
    images: [...(p.images ?? [])].sort((a, b) => {
      if (a.is_cover !== b.is_cover) return a.is_cover ? -1 : 1;
      return a.sort_order - b.sort_order;
    }),
  }));

  // Clean up any deleted or unavailable product IDs from localStorage
  const availableIds = new Set(products.map((p) => p.id));
  if (availableIds.size !== ids.length) {
    writeStoredIds(ids.filter((id) => availableIds.has(id)));
  }

  // Preserve the user's saved order
  const byId = new Map(products.map((p) => [p.id, p]));
  return ids.map((id) => byId.get(id)).filter((p): p is Product => Boolean(p));
}
