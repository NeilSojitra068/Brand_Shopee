import { NextResponse } from "next/server";
import { requireOwner } from "@/lib/server/auth";
import { isValidUuid, validatePromotionPayload } from "@/lib/server/validation";
import { safelyCleanupUnusedMedia } from "@/lib/server/storage-utils";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireOwner();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!isValidUuid(id)) {
    return NextResponse.json({ error: "Invalid promotion ID." }, { status: 400 });
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const bodyObj = rawBody as Record<string, unknown>;

  // Support status-only quick toggle or full update
  if (
    Object.keys(bodyObj).length === 1 &&
    typeof bodyObj.status === "string" &&
    ["draft", "published", "inactive"].includes(bodyObj.status)
  ) {
    const { data, error } = await auth.supabase
      .from("promotions")
      .update({ status: bodyObj.status, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: error?.message ?? "Failed to update promotion." },
        { status: 400 }
      );
    }
    return NextResponse.json({ promotion: data });
  }

  const parsed = validatePromotionPayload(rawBody);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const { data: existingPromo } = await auth.supabase
    .from("promotions")
    .select("image_url")
    .eq("id", id)
    .single();

  const { data, error } = await auth.supabase
    .from("promotions")
    .update({ ...parsed.data, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select()
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: error?.message ?? "Failed to update promotion." },
      { status: 400 }
    );
  }

  if (
    existingPromo?.image_url &&
    existingPromo.image_url !== parsed.data.image_url
  ) {
    await safelyCleanupUnusedMedia(auth.supabase, {
      table: "promotions",
      column: "image_url",
      excludeId: id,
      oldUrl: existingPromo.image_url,
      expectedFolder: "promotions",
    });
  }

  return NextResponse.json({ promotion: data });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireOwner();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!isValidUuid(id)) {
    return NextResponse.json({ error: "Invalid promotion ID." }, { status: 400 });
  }

  const { data: existingPromo } = await auth.supabase
    .from("promotions")
    .select("image_url")
    .eq("id", id)
    .single();

  const { error } = await auth.supabase.from("promotions").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  if (existingPromo?.image_url) {
    await safelyCleanupUnusedMedia(auth.supabase, {
      table: "promotions",
      column: "image_url",
      excludeId: id,
      oldUrl: existingPromo.image_url,
      expectedFolder: "promotions",
    });
  }

  return NextResponse.json({ deleted: true });
}
