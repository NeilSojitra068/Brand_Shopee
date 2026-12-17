import { Hono } from "hono";
import type { AppVariables } from "../middleware/requireOwner.ts";
import { isValidUuid, validatePromotionPayload } from "../lib/validation.ts";
import { safelyCleanupUnusedMedia } from "../lib/storage-utils.ts";

export const promotionsRoutes = new Hono<{ Variables: AppVariables }>();

promotionsRoutes.post("/", async (c) => {
  const supabase = c.get("supabase");

  let rawBody: unknown;
  try {
    rawBody = await c.req.json();
  } catch {
    return c.json({ error: "Invalid JSON body." }, 400);
  }

  const parsed = validatePromotionPayload(rawBody);
  if (!parsed.ok) {
    return c.json({ error: parsed.error }, 400);
  }

  const { data, error } = await supabase
    .from("promotions")
    .insert(parsed.data)
    .select()
    .single();

  if (error || !data) {
    return c.json(
      { error: error?.message ?? "Failed to create promotion." },
      400
    );
  }

  return c.json({ promotion: data }, 201);
});

promotionsRoutes.patch("/:id", async (c) => {
  const supabase = c.get("supabase");
  const id = c.req.param("id");

  if (!isValidUuid(id)) {
    return c.json({ error: "Invalid promotion ID." }, 400);
  }

  let rawBody: unknown;
  try {
    rawBody = await c.req.json();
  } catch {
    return c.json({ error: "Invalid JSON body." }, 400);
  }

  const bodyObj = rawBody as Record<string, unknown>;

  if (
    Object.keys(bodyObj).length === 1 &&
    typeof bodyObj.status === "string" &&
    ["draft", "published", "inactive"].includes(bodyObj.status)
  ) {
    const { data, error } = await supabase
      .from("promotions")
      .update({ status: bodyObj.status, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single();

    if (error || !data) {
      return c.json(
        { error: error?.message ?? "Failed to update promotion." },
        400
      );
    }
    return c.json({ promotion: data });
  }

  const parsed = validatePromotionPayload(rawBody);
  if (!parsed.ok) {
    return c.json({ error: parsed.error }, 400);
  }

  const { data: existingPromo } = await supabase
    .from("promotions")
    .select("image_url")
    .eq("id", id)
    .single();

  const { data, error } = await supabase
    .from("promotions")
    .update({ ...parsed.data, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select()
    .single();

  if (error || !data) {
    return c.json(
      { error: error?.message ?? "Failed to update promotion." },
      400
    );
  }

  if (
    existingPromo?.image_url &&
    existingPromo.image_url !== parsed.data.image_url
  ) {
    await safelyCleanupUnusedMedia(supabase, {
      table: "promotions",
      column: "image_url",
      excludeId: id,
      oldUrl: existingPromo.image_url,
      expectedFolder: "promotions",
    });
  }

  return c.json({ promotion: data });
});

promotionsRoutes.delete("/:id", async (c) => {
  const supabase = c.get("supabase");
  const id = c.req.param("id");

  if (!isValidUuid(id)) {
    return c.json({ error: "Invalid promotion ID." }, 400);
  }

  const { data: existingPromo } = await supabase
    .from("promotions")
    .select("image_url")
    .eq("id", id)
    .single();

  const { error } = await supabase.from("promotions").delete().eq("id", id);
  if (error) {
    return c.json({ error: error.message }, 400);
  }

  if (existingPromo?.image_url) {
    await safelyCleanupUnusedMedia(supabase, {
      table: "promotions",
      column: "image_url",
      excludeId: id,
      oldUrl: existingPromo.image_url,
      expectedFolder: "promotions",
    });
  }

  return c.json({ deleted: true });
});
