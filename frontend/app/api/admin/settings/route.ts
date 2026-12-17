import { NextResponse } from "next/server";
import { requireOwner } from "@/lib/server/auth";
import { validateStoreSettingsPayload } from "@/lib/server/validation";

export async function PUT(request: Request) {
  const auth = await requireOwner();
  if (!auth.ok) return auth.response;

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = validateStoreSettingsPayload(rawBody);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const { data, error } = await auth.supabase
    .from("store_settings")
    .upsert({
      id: 1,
      ...parsed.data,
      updated_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: error?.message ?? "Failed to update store settings." },
      { status: 400 }
    );
  }

  return NextResponse.json({ settings: data });
}
