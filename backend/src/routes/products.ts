import { Hono } from "hono";
import type { AppVariables } from "../middleware/requireOwner.ts";
import {
  isValidUuid,
  validateProductPayload,
  validateProductStatusValue,
} from "../lib/validation.ts";
import { slugify } from "../lib/constants.ts";
import { MEDIA_BUCKET } from "../lib/storage-utils.ts";

export const productsRoutes = new Hono<{ Variables: AppVariables }>();

productsRoutes.post("/", async (c) => {
  const supabase = c.get("supabase");

  let rawBody: unknown;
  try {
    rawBody = await c.req.json();
  } catch {
    return c.json({ error: "Invalid JSON body." }, 400);
  }

  const parsed = validateProductPayload(rawBody);
  if (!parsed.ok) {
    return c.json({ error: parsed.error }, 400);
  }

  const input = parsed.data;
  const uniqueSlug = `${slugify(input.name)}-${Date.now().toString(36).slice(-4)}`;

  const { data: product, error: prodError } = await supabase
    .from("products")
    .insert({
      name: input.name,
      slug: uniqueSlug,
      brand_id: input.brand_id,
      selling_price: input.selling_price,
      original_price: input.original_price,
      description: input.description,
      fabric: input.fabric,
      colour: input.colour,
      style: input.style,
      collection: input.collection,
      status: input.status,
      is_featured: input.is_featured,
    })
    .select()
    .single();

  if (prodError || !product) {
    return c.json(
      { error: prodError?.message ?? "Failed to create product." },
      400
    );
  }

  if (input.images.length > 0) {
    const { error: imgError } = await supabase.from("product_images").insert(
      input.images.map((img, idx) => ({
        product_id: product.id,
        image_url: img.image_url,
        storage_path: img.storage_path,
        is_cover: img.is_cover,
        sort_order: idx,
      }))
    );

    if (imgError) {
      await supabase.from("products").delete().eq("id", product.id);
      return c.json({ error: imgError.message }, 400);
    }
  }

  if (input.sizes.length > 0) {
    const { error: sizeError } = await supabase.from("product_sizes").insert(
      input.sizes.map((s) => ({
        product_id: product.id,
        size: s.size,
        bust_inches: s.bust_inches,
        is_available: s.is_available,
      }))
    );

    if (sizeError) {
      await supabase.from("products").delete().eq("id", product.id);
      return c.json({ error: sizeError.message }, 400);
    }
  }

  const { data: fullProduct, error: reloadErr } = await supabase
    .from("products")
    .select(
      `
      *,
      brand:brands(*),
      images:product_images(*),
      sizes:product_sizes(*)
    `
    )
    .eq("id", product.id)
    .single();

  if (reloadErr || !fullProduct) {
    return c.json(
      { error: "Product created but could not be reloaded." },
      500
    );
  }

  return c.json({ product: fullProduct }, 201);
});

productsRoutes.patch("/:id/status", async (c) => {
  const supabase = c.get("supabase");
  const id = c.req.param("id");

  if (!isValidUuid(id)) {
    return c.json({ error: "Invalid product ID." }, 400);
  }

  let rawBody: unknown;
  try {
    rawBody = await c.req.json();
  } catch {
    return c.json({ error: "Invalid JSON body." }, 400);
  }

  const status = (rawBody as Record<string, unknown>)?.status;
  if (!validateProductStatusValue(status)) {
    return c.json({ error: "Invalid product status." }, 400);
  }

  const { error } = await supabase
    .from("products")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", id);

  if (error) {
    return c.json({ error: error.message }, 400);
  }

  return c.json({ status });
});

productsRoutes.patch("/:id", async (c) => {
  const supabase = c.get("supabase");
  const id = c.req.param("id");

  if (!isValidUuid(id)) {
    return c.json({ error: "Invalid product ID." }, 400);
  }

  let rawBody: unknown;
  try {
    rawBody = await c.req.json();
  } catch {
    return c.json({ error: "Invalid JSON body." }, 400);
  }

  const parsed = validateProductPayload(rawBody);
  if (!parsed.ok) {
    return c.json({ error: parsed.error }, 400);
  }

  const input = parsed.data;

  const { data: oldImages } = await supabase
    .from("product_images")
    .select("storage_path")
    .eq("product_id", id);

  const oldPaths = (oldImages ?? [])
    .map((img: { storage_path: string | null }) => img.storage_path)
    .filter((p): p is string => Boolean(p));

  const newPaths = new Set(
    input.images
      .map((img) => img.storage_path)
      .filter((p): p is string => Boolean(p))
  );

  const removedPaths = oldPaths.filter((p) => !newPaths.has(p));

  const { error: prodError } = await supabase
    .from("products")
    .update({
      name: input.name,
      brand_id: input.brand_id,
      selling_price: input.selling_price,
      original_price: input.original_price,
      description: input.description,
      fabric: input.fabric,
      colour: input.colour,
      style: input.style,
      collection: input.collection,
      status: input.status,
      is_featured: input.is_featured,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (prodError) {
    return c.json({ error: prodError.message }, 400);
  }

  const { error: delImgErr } = await supabase
    .from("product_images")
    .delete()
    .eq("product_id", id);
  if (delImgErr) {
    return c.json({ error: delImgErr.message }, 400);
  }

  if (input.images.length > 0) {
    const { error: insImgErr } = await supabase.from("product_images").insert(
      input.images.map((img, idx) => ({
        product_id: id,
        image_url: img.image_url,
        storage_path: img.storage_path,
        is_cover: img.is_cover,
        sort_order: idx,
      }))
    );
    if (insImgErr) {
      return c.json({ error: insImgErr.message }, 400);
    }
  }

  const { error: delSizeErr } = await supabase
    .from("product_sizes")
    .delete()
    .eq("product_id", id);
  if (delSizeErr) {
    return c.json({ error: delSizeErr.message }, 400);
  }

  if (input.sizes.length > 0) {
    const { error: insSizeErr } = await supabase.from("product_sizes").insert(
      input.sizes.map((s) => ({
        product_id: id,
        size: s.size,
        bust_inches: s.bust_inches,
        is_available: s.is_available,
      }))
    );
    if (insSizeErr) {
      return c.json({ error: insSizeErr.message }, 400);
    }
  }

  if (removedPaths.length > 0) {
    await supabase.storage.from(MEDIA_BUCKET).remove(removedPaths);
  }

  const { data: updated, error: reloadErr } = await supabase
    .from("products")
    .select(
      `
      *,
      brand:brands(*),
      images:product_images(*),
      sizes:product_sizes(*)
    `
    )
    .eq("id", id)
    .single();

  if (reloadErr || !updated) {
    return c.json(
      { error: "Product updated but could not be reloaded." },
      500
    );
  }

  return c.json({ product: updated });
});

productsRoutes.delete("/:id", async (c) => {
  const supabase = c.get("supabase");
  const id = c.req.param("id");

  if (!isValidUuid(id)) {
    return c.json({ error: "Invalid product ID." }, 400);
  }

  const { data: images } = await supabase
    .from("product_images")
    .select("storage_path")
    .eq("product_id", id);

  const paths = (images ?? [])
    .map((img: { storage_path: string | null }) => img.storage_path)
    .filter((p): p is string => Boolean(p));

  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) {
    return c.json({ error: error.message }, 400);
  }

  if (paths.length > 0) {
    await supabase.storage.from(MEDIA_BUCKET).remove(paths);
  }

  return c.json({ deleted: true });
});
