import { NextResponse } from "next/server";
import { requireOwner } from "@/lib/server/auth";
import { isValidUuid, validateProductPayload } from "@/lib/server/validation";

const BUCKET_NAME = "brand-shopee-media";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireOwner();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!isValidUuid(id)) {
    return NextResponse.json({ error: "Invalid product ID." }, { status: 400 });
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = validateProductPayload(rawBody);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const input = parsed.data;

  // Snapshot existing image storage paths to clean up any removed images safely
  const { data: oldImages } = await auth.supabase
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

  const { error: prodError } = await auth.supabase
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
    return NextResponse.json({ error: prodError.message }, { status: 400 });
  }

  const { error: delImgErr } = await auth.supabase
    .from("product_images")
    .delete()
    .eq("product_id", id);
  if (delImgErr) {
    return NextResponse.json({ error: delImgErr.message }, { status: 400 });
  }

  if (input.images.length > 0) {
    const { error: insImgErr } = await auth.supabase
      .from("product_images")
      .insert(
        input.images.map((img, idx) => ({
          product_id: id,
          image_url: img.image_url,
          storage_path: img.storage_path,
          is_cover: img.is_cover,
          sort_order: idx,
        }))
      );
    if (insImgErr) {
      return NextResponse.json({ error: insImgErr.message }, { status: 400 });
    }
  }

  const { error: delSizeErr } = await auth.supabase
    .from("product_sizes")
    .delete()
    .eq("product_id", id);
  if (delSizeErr) {
    return NextResponse.json({ error: delSizeErr.message }, { status: 400 });
  }

  if (input.sizes.length > 0) {
    const { error: insSizeErr } = await auth.supabase
      .from("product_sizes")
      .insert(
        input.sizes.map((s) => ({
          product_id: id,
          size: s.size,
          bust_inches: s.bust_inches,
          is_available: s.is_available,
        }))
      );
    if (insSizeErr) {
      return NextResponse.json({ error: insSizeErr.message }, { status: 400 });
    }
  }

  if (removedPaths.length > 0) {
    await auth.supabase.storage.from(BUCKET_NAME).remove(removedPaths);
  }

  const { data: updated, error: reloadErr } = await auth.supabase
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
    return NextResponse.json(
      { error: "Product updated but could not be reloaded." },
      { status: 500 }
    );
  }

  return NextResponse.json({ product: updated });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireOwner();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!isValidUuid(id)) {
    return NextResponse.json({ error: "Invalid product ID." }, { status: 400 });
  }

  const { data: images } = await auth.supabase
    .from("product_images")
    .select("storage_path")
    .eq("product_id", id);

  const paths = (images ?? [])
    .map((img: { storage_path: string | null }) => img.storage_path)
    .filter((p): p is string => Boolean(p));

  const { error } = await auth.supabase.from("products").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  if (paths.length > 0) {
    await auth.supabase.storage.from(BUCKET_NAME).remove(paths);
  }

  return NextResponse.json({ deleted: true });
}
