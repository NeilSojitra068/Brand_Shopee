import { Hono } from "hono";
import type { AppVariables } from "../middleware/requireOwner.ts";
import { isValidUuid, validateBrandPayload } from "../lib/validation.ts";
import { safelyCleanupUnusedMedia } from "../lib/storage-utils.ts";
import { slugify } from "../lib/constants.ts";

export const brandsRoutes = new Hono<{ Variables: AppVariables }>();

brandsRoutes.post("/", async (c) => {
  const supabase = c.get("supabase");

  let rawBody: unknown;
  try {
    rawBody = await c.req.json();
  } catch {
    return c.json({ error: "Invalid JSON body." }, 400);
  }

  const parsed = validateBrandPayload(rawBody);
  if (!parsed.ok) {
    return c.json({ error: parsed.error }, 400);
  }

  const input = parsed.data;
  const { data, error } = await supabase
    .from("brands")
    .insert({
      name: input.name,
      slug: slugify(input.name),
      tagline: input.tagline,
      description: input.description,
      logo_url: input.logo_url,
      is_featured: input.is_featured,
      is_active: input.is_active,
      display_order: input.display_order,
    })
    .select()
    .single();

  if (error || !data) {
    return c.json(
      { error: error?.message ?? "Failed to create brand." },
      400
    );
  }

  return c.json({ brand: data }, 201);
});

brandsRoutes.patch("/:id", async (c) => {
  const supabase = c.get("supabase");
  const id = c.req.param("id");

  if (!isValidUuid(id)) {
    return c.json({ error: "Invalid brand ID." }, 400);
  }

  let rawBody: unknown;
  try {
    rawBody = await c.req.json();
  } catch {
    return c.json({ error: "Invalid JSON body." }, 400);
  }

  const parsed = validateBrandPayload(rawBody);
  if (!parsed.ok) {
    return c.json({ error: parsed.error }, 400);
  }

  const { data: existingBrand } = await supabase
    .from("brands")
    .select("logo_url")
    .eq("id", id)
    .single();

  const input = parsed.data;
  const { data, error } = await supabase
    .from("brands")
    .update({
      name: input.name,
      slug: slugify(input.name),
      tagline: input.tagline,
      description: input.description,
      logo_url: input.logo_url,
      is_featured: input.is_featured,
      is_active: input.is_active,
      display_order: input.display_order,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select()
    .single();

  if (error || !data) {
    return c.json(
      { error: error?.message ?? "Failed to update brand." },
      400
    );
  }

  if (existingBrand?.logo_url && existingBrand.logo_url !== input.logo_url) {
    await safelyCleanupUnusedMedia(supabase, {
      table: "brands",
      column: "logo_url",
      excludeId: id,
      oldUrl: existingBrand.logo_url,
      expectedFolder: "brands",
    });
  }

  return c.json({ brand: data });
});

brandsRoutes.delete("/:id", async (c) => {
  const supabase = c.get("supabase");
  const id = c.req.param("id");

  if (!isValidUuid(id)) {
    return c.json({ error: "Invalid brand ID." }, 400);
  }

  const { count } = await supabase
    .from("products")
    .select("id", { count: "exact", head: true })
    .eq("brand_id", id);

  if ((count ?? 0) > 0) {
    return c.json(
      {
        error: `Cannot delete this brand because ${count} product(s) are still linked to it. Reassign or remove those products first.`,
      },
      409
    );
  }

  const { data: existingBrand } = await supabase
    .from("brands")
    .select("logo_url")
    .eq("id", id)
    .single();

  const { error } = await supabase.from("brands").delete().eq("id", id);
  if (error) {
    return c.json({ error: error.message }, 400);
  }

  if (existingBrand?.logo_url) {
    await safelyCleanupUnusedMedia(supabase, {
      table: "brands",
      column: "logo_url",
      excludeId: id,
      oldUrl: existingBrand.logo_url,
      expectedFolder: "brands",
    });
  }

  return c.json({ deleted: true });
});
