import { Hono } from "hono";
import type { AppVariables } from "../middleware/requireOwner.ts";
import {
  hasValidImageSignature,
  validateUploadMetadata,
} from "../lib/validation.ts";
import { MEDIA_BUCKET } from "../lib/storage-utils.ts";

export const storageRoutes = new Hono<{ Variables: AppVariables }>();

storageRoutes.post("/", async (c) => {
  const supabase = c.get("supabase");

  let formData: FormData;
  try {
    formData = await c.req.formData();
  } catch {
    return c.json({ error: "Invalid multipart form data." }, 400);
  }

  const file = formData.get("file");
  const folder = String(formData.get("folder") ?? "products");

  if (!(file instanceof File)) {
    return c.json({ error: "Image file is required." }, 400);
  }

  const check = validateUploadMetadata(file.type, file.size, folder, file.name);
  if (!check.ok) {
    return c.json({ error: check.error }, 400);
  }

  const ext =
    file.type === "image/png"
      ? "png"
      : file.type === "image/jpeg"
        ? "jpg"
        : "webp";
  const storagePath = `${folder}/${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 8)}.${ext}`;

  const buffer = Buffer.from(await file.arrayBuffer());
  if (!hasValidImageSignature(buffer)) {
    return c.json({ error: "Invalid image file contents." }, 400);
  }

  const { error } = await supabase.storage
    .from(MEDIA_BUCKET)
    .upload(storagePath, buffer, {
      contentType: file.type,
      cacheControl: "3600",
      upsert: false,
    });

  if (error) {
    return c.json({ error: error.message }, 400);
  }

  const { data: urlData } = supabase.storage
    .from(MEDIA_BUCKET)
    .getPublicUrl(storagePath);

  return c.json({
    image_url: urlData.publicUrl,
    storage_path: storagePath,
  });
});

storageRoutes.delete("/", async (c) => {
  const supabase = c.get("supabase");

  let rawBody: unknown;
  try {
    rawBody = await c.req.json();
  } catch {
    return c.json({ error: "Invalid JSON body." }, 400);
  }

  const paths = (rawBody as Record<string, unknown>)?.paths;
  if (!Array.isArray(paths) || paths.length === 0) {
    return c.json({ removed: 0 });
  }

  const safePaths = paths.filter(
    (p): p is string =>
      typeof p === "string" &&
      p.length > 0 &&
      !p.includes("..") &&
      /^(products|brands|promotions|store)\//.test(p)
  );

  if (safePaths.length > 0) {
    const { error } = await supabase.storage
      .from(MEDIA_BUCKET)
      .remove(safePaths);
    if (error) {
      return c.json({ error: error.message }, 400);
    }
  }

  return c.json({ removed: safePaths.length });
});
