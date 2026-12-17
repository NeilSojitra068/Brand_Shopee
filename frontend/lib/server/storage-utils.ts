import type { SupabaseClient } from "@supabase/supabase-js";

export const MEDIA_BUCKET = "brand-shopee-media";

/**
 * Extracts a relative Storage object path from a Supabase public Storage URL
 * ONLY if it belongs to the expected folder in `brand-shopee-media`.
 * Returns null for external URLs, empty values, or paths outside the folder.
 */
export function extractManagedStoragePath(
  imageUrl: string | null | undefined,
  expectedFolder: "brands" | "promotions" | "products" | "store"
): string | null {
  if (!imageUrl || typeof imageUrl !== "string") return null;

  const marker = `/storage/v1/object/public/${MEDIA_BUCKET}/`;
  const idx = imageUrl.indexOf(marker);
  if (idx === -1) return null;

  const rawPath = imageUrl.slice(idx + marker.length).split("?")[0].trim();
  if (!rawPath || rawPath.includes("..")) return null;
  if (!rawPath.startsWith(`${expectedFolder}/`)) return null;

  return rawPath;
}

/**
 * Safely deletes a Storage object only if no other record in the target table
 * still references the same URL. Storage failures are caught so DB state stays consistent.
 */
export async function safelyCleanupUnusedMedia(
  supabase: SupabaseClient,
  options: {
    table: "brands" | "promotions";
    column: "logo_url" | "image_url";
    excludeId: string;
    oldUrl: string | null | undefined;
    expectedFolder: "brands" | "promotions";
  }
): Promise<boolean> {
  const path = extractManagedStoragePath(
    options.oldUrl,
    options.expectedFolder
  );
  if (!path) return false;

  const { count, error: countErr } = await supabase
    .from(options.table)
    .select("id", { count: "exact", head: true })
    .eq(options.column, options.oldUrl!)
    .neq("id", options.excludeId);

  if (countErr || (count ?? 0) > 0) {
    return false;
  }

  const { error: removeErr } = await supabase.storage
    .from(MEDIA_BUCKET)
    .remove([path]);

  return !removeErr;
}
