import { NextResponse } from "next/server";
import { requireOwner } from "@/lib/server/auth";
import { validatePromotionPayload } from "@/lib/server/validation";

export async function POST(request: Request) {
  const auth = await requireOwner();
  if (!auth.ok) return auth.response;

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = validatePromotionPayload(rawBody);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const { data, error } = await auth.supabase
    .from("promotions")
    .insert(parsed.data)
    .select()
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: error?.message ?? "Failed to create promotion." },
      { status: 400 }
    );
  }

  return NextResponse.json({ promotion: data }, { status: 201 });
}
