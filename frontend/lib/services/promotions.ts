import { createClient } from "@/lib/supabase/client";
import { adminFetch } from "@/lib/api-client";
import { DEV_PROMOTIONS } from "@/lib/dev-fallback";
import type { Promotion, PromotionStatus } from "@/types/database";

export function isPromotionActive(promo: Promotion): boolean {
  if (promo.status !== "published") return false;
  const now = new Date();
  if (promo.start_date && new Date(promo.start_date) > now) return false;
  if (promo.end_date && new Date(promo.end_date) < now) return false;
  return true;
}

export function isPromotionExpired(promo: Promotion): boolean {
  if (!promo.end_date) return false;
  return new Date(promo.end_date) < new Date();
}

export async function getActivePromotions(): Promise<Promotion[]> {
  const supabase = createClient();

  if (!supabase) {
    return DEV_PROMOTIONS.filter(isPromotionActive);
  }

  const { data, error } = await supabase
    .from("promotions")
    .select("*")
    .eq("status", "published")
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return (data as Promotion[]).filter(isPromotionActive);
}

export async function getAllPromotions(): Promise<Promotion[]> {
  const supabase = createClient();

  if (!supabase) {
    return DEV_PROMOTIONS;
  }

  const { data, error } = await supabase
    .from("promotions")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return data as Promotion[];
}

export interface SavePromotionInput {
  title: string;
  description: string | null;
  badge_text: string | null;
  image_url: string | null;
  link_url: string | null;
  start_date: string | null;
  end_date: string | null;
  status: PromotionStatus;
  is_banner: boolean;
}

export async function createPromotion(
  input: SavePromotionInput
): Promise<Promotion> {
  const res = await adminFetch("/api/admin/promotions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const payload = await res.json();
  if (!res.ok) throw new Error(payload.error ?? "Failed to create promotion.");
  return payload.promotion as Promotion;
}

export async function updatePromotion(
  id: string,
  input: Partial<SavePromotionInput>
): Promise<Promotion> {
  const res = await adminFetch(
    `/api/admin/promotions/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    }
  );
  const payload = await res.json();
  if (!res.ok) throw new Error(payload.error ?? "Failed to update promotion.");
  return payload.promotion as Promotion;
}

export async function deletePromotion(id: string): Promise<void> {
  const res = await adminFetch(
    `/api/admin/promotions/${encodeURIComponent(id)}`,
    {
      method: "DELETE",
    }
  );
  const payload = await res.json();
  if (!res.ok) throw new Error(payload.error ?? "Failed to delete promotion.");
}
