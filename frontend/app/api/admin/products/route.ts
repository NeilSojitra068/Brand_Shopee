import { NextResponse } from "next/server";
import { requireOwner } from "@/lib/server/auth";
import { validateProductPayload } from "@/lib/server/validation";
import { slugify } from "@/lib/constants";

export async function POST(request: Request) {
  const auth = await requireOwner();
  if (!auth.ok) return auth.response;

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
  const uniqueSlug = `${slugify(input.name)}-${Date.now().toString(36).slice(-4)}`;

  const { data: product, error: prodError } = await auth.supabase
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
    return NextResponse.json(
      { error: prodError?.message ?? "Failed to create product." },
      { status: 400 }
    );
  }

  if (input.images.length > 0) {
    const { error: imgError } = await auth.supabase
      .from("product_images")
      .insert(
        input.images.map((img, idx) => ({
          product_id: product.id,
          image_url: img.image_url,
          storage_path: img.storage_path,
          is_cover: img.is_cover,
          sort_order: idx,
        }))
      );

    if (imgError) {
      await auth.supabase.from("products").delete().eq("id", product.id);
      return NextResponse.json({ error: imgError.message }, { status: 400 });
    }
  }

  if (input.sizes.length > 0) {
    const { error: sizeError } = await auth.supabase
      .from("product_sizes")
      .insert(
        input.sizes.map((s) => ({
          product_id: product.id,
          size: s.size,
          bust_inches: s.bust_inches,
          is_available: s.is_available,
        }))
      );

    if (sizeError) {
      await auth.supabase.from("products").delete().eq("id", product.id);
      return NextResponse.json({ error: sizeError.message }, { status: 400 });
    }
  }

  const { data: fullProduct, error: reloadErr } = await auth.supabase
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
    return NextResponse.json(
      { error: "Product created but could not be reloaded." },
      { status: 500 }
    );
  }

  return NextResponse.json({ product: fullProduct }, { status: 201 });
}
