import { NextResponse } from "next/server";
import { requireOwner } from "@/lib/server/auth";
import {
  hasValidImageSignature,
  validateUploadMetadata,
} from "@/lib/server/validation";

const BUCKET_NAME = "brand-shopee-media";

export async function POST(request: Request) {
  const auth = await requireOwner();
  if (!auth.ok) return auth.response;

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid multipart form data." }, { status: 400 });
  }

  const file = formData.get("file");
  const folder = String(formData.get("folder") ?? "products");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Image file is required." }, { status: 400 });
  }

  const check = validateUploadMetadata(file.type, file.size, folder, file.name);
  if (!check.ok) {
    return NextResponse.json({ error: check.error }, { status: 400 });
  }

  const ext = file.type === "image/png" ? "png" : file.type === "image/jpeg" ? "jpg" : "webp";
  const storagePath = `${folder}/${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 8)}.${ext}`;

  const buffer = Buffer.from(await file.arrayBuffer());
  if (!hasValidImageSignature(buffer)) {
    return NextResponse.json(
      { error: "Invalid image file contents." },
      { status: 400 }
    );
  }

  const { error } = await auth.supabase.storage
    .from(BUCKET_NAME)
    .upload(storagePath, buffer, {
      contentType: file.type,
      cacheControl: "3600",
      upsert: false,
    });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  const { data: urlData } = auth.supabase.storage
    .from(BUCKET_NAME)
    .getPublicUrl(storagePath);

  return NextResponse.json({
    image_url: urlData.publicUrl,
    storage_path: storagePath,
  });
}

export async function DELETE(request: Request) {
  const auth = await requireOwner();
  if (!auth.ok) return auth.response;

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const paths = (rawBody as Record<string, unknown>)?.paths;
  if (!Array.isArray(paths) || paths.length === 0) {
    return NextResponse.json({ removed: 0 });
  }

  const safePaths = paths.filter(
    (p): p is string =>
      typeof p === "string" &&
      p.length > 0 &&
      !p.includes("..") &&
      /^(products|brands|promotions|store)\//.test(p)
  );

  if (safePaths.length > 0) {
    const { error } = await auth.supabase.storage
      .from(BUCKET_NAME)
      .remove(safePaths);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
  }

  return NextResponse.json({ removed: safePaths.length });
}
