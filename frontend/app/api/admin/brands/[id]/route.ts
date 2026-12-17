import { NextResponse } from "next/server";
import { requireOwner } from "@/lib/server/auth";
import { isValidUuid, validateBrandPayload } from "@/lib/server/validation";
import { safelyCleanupUnusedMedia } from "@/lib/server/storage-utils";
import { slugify } from "@/lib/constants";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireOwner();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!isValidUuid(id)) {
    return NextResponse.json({ error: "Invalid brand ID." }, { status: 400 });
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = validateBrandPayload(rawBody);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const { data: existingBrand } = await auth.supabase
    .from("brands")
    .select("logo_url")
    .eq("id", id)
    .single();

  const input = parsed.data;
  const { data, error } = await auth.supabase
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
    return NextResponse.json(
      { error: error?.message ?? "Failed to update brand." },
      { status: 400 }
    );
  }

  if (existingBrand?.logo_url && existingBrand.logo_url !== input.logo_url) {
    await safelyCleanupUnusedMedia(auth.supabase, {
      table: "brands",
      column: "logo_url",
      excludeId: id,
      oldUrl: existingBrand.logo_url,
      expectedFolder: "brands",
    });
  }

  return NextResponse.json({ brand: data });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireOwner();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!isValidUuid(id)) {
    return NextResponse.json({ error: "Invalid brand ID." }, { status: 400 });
  }

  const { count } = await auth.supabase
    .from("products")
    .select("id", { count: "exact", head: true })
    .eq("brand_id", id);

  if ((count ?? 0) > 0) {
    return NextResponse.json(
      {
        error: `Cannot delete this brand because ${count} product(s) are still linked to it. Reassign or remove those products first.`,
      },
      { status: 409 }
    );
  }

  const { data: existingBrand } = await auth.supabase
    .from("brands")
    .select("logo_url")
    .eq("id", id)
    .single();

  const { error } = await auth.supabase.from("brands").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  if (existingBrand?.logo_url) {
    await safelyCleanupUnusedMedia(auth.supabase, {
      table: "brands",
      column: "logo_url",
      excludeId: id,
      oldUrl: existingBrand.logo_url,
      expectedFolder: "brands",
    });
  }

  return NextResponse.json({ deleted: true });
}
