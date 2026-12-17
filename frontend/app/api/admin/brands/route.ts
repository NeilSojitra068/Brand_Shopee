import { NextResponse } from "next/server";
import { requireOwner } from "@/lib/server/auth";
import { validateBrandPayload } from "@/lib/server/validation";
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

  const parsed = validateBrandPayload(rawBody);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const input = parsed.data;
  const { data, error } = await auth.supabase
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
    return NextResponse.json(
      { error: error?.message ?? "Failed to create brand." },
      { status: 400 }
    );
  }

  return NextResponse.json({ brand: data }, { status: 201 });
}
