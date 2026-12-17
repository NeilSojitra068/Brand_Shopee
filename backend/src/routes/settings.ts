import { Hono } from "hono";
import type { AppVariables } from "../middleware/requireOwner.ts";
import { validateStoreSettingsPayload } from "../lib/validation.ts";

export const settingsRoutes = new Hono<{ Variables: AppVariables }>();

settingsRoutes.put("/", async (c) => {
  const supabase = c.get("supabase");

  let rawBody: unknown;
  try {
    rawBody = await c.req.json();
  } catch {
    return c.json({ error: "Invalid JSON body." }, 400);
  }

  const parsed = validateStoreSettingsPayload(rawBody);
  if (!parsed.ok) {
    return c.json({ error: parsed.error }, 400);
  }

  const { data, error } = await supabase
    .from("store_settings")
    .upsert({
      id: 1,
      ...parsed.data,
      updated_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error || !data) {
    return c.json(
      { error: error?.message ?? "Failed to update store settings." },
      400
    );
  }

  return c.json({ settings: data });
});
