import { createClient } from "@/lib/supabase/client";
import { adminFetch } from "@/lib/api-client";
import { DEV_STORE_SETTINGS } from "@/lib/dev-fallback";
import type { StoreSettings } from "@/types/database";

export async function getStoreSettings(): Promise<StoreSettings> {
  const supabase = createClient();
  if (!supabase) {
    return DEV_STORE_SETTINGS;
  }

  const { data, error } = await supabase
    .from("store_settings")
    .select("*")
    .eq("id", 1)
    .single();

  if (error || !data) {
    return DEV_STORE_SETTINGS;
  }

  return data as StoreSettings;
}

export type UpdateStoreSettingsInput = Omit<StoreSettings, "id" | "updated_at">;

export async function updateStoreSettings(
  input: UpdateStoreSettingsInput
): Promise<StoreSettings> {
  const res = await adminFetch("/api/admin/settings", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const payload = await res.json();
  if (!res.ok) {
    throw new Error(payload.error ?? "Failed to update store settings.");
  }
  return payload.settings as StoreSettings;
}
