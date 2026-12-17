import { NextResponse } from "next/server";
import { requireOwner } from "@/lib/server/auth";
import {
  isValidUuid,
  validateProductStatusValue,
} from "@/lib/server/validation";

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

  const status = (rawBody as Record<string, unknown>)?.status;
  if (!validateProductStatusValue(status)) {
    return NextResponse.json({ error: "Invalid product status." }, { status: 400 });
  }

  const { error } = await auth.supabase
    .from("products")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ status });
}
