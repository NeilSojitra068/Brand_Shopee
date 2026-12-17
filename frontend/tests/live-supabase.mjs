import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { createClient } from "@supabase/supabase-js";

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) {
    throw new Error(".env.local not found in frontend/");
  }
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  const env = {};
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, "");
    env[key] = val;
  }
  return env;
}

async function run() {
  const env = loadEnvLocal();
  const url = env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local");
  }

  const supabase = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // 1. Public read: store_settings
  const { data: settings, error: settingsErr } = await supabase
    .from("store_settings")
    .select("id, store_name")
    .eq("id", 1)
    .single();
  assert.equal(settingsErr, null, `store_settings read error: ${settingsErr?.message}`);
  assert.equal(settings.id, 1);
  console.log("PASS: Public read store_settings (store_name:", settings.store_name + ")");

  // 2. Public read: active brands only
  const { data: brands, error: brandsErr } = await supabase
    .from("brands")
    .select("id, name, is_active");
  assert.equal(brandsErr, null, `brands read error: ${brandsErr?.message}`);
  assert.ok(
    (brands ?? []).every((b) => b.is_active === true),
    "Inactive brand leaked to public anon client"
  );
  console.log(`PASS: Public read brands (${brands?.length ?? 0} active brands, 0 inactive leaked)`);

  // 3. Public read: available products only
  const { data: products, error: productsErr } = await supabase
    .from("products")
    .select("id, status");
  assert.equal(productsErr, null, `products read error: ${productsErr?.message}`);
  assert.ok(
    (products ?? []).every((p) => p.status === "available"),
    "Non-available product leaked to public anon client"
  );
  console.log(`PASS: Public read products (${products?.length ?? 0} available products, 0 sold/hidden/draft leaked)`);

  // 4. Public read: published promotions only
  const { data: promos, error: promosErr } = await supabase
    .from("promotions")
    .select("id, status");
  assert.equal(promosErr, null, `promotions read error: ${promosErr?.message}`);
  assert.ok(
    (promos ?? []).every((p) => p.status === "published"),
    "Draft/inactive promotion leaked to public anon client"
  );
  console.log(`PASS: Public read promotions (${promos?.length ?? 0} published promotions)`);

  // 5. Public anon cannot read profiles
  const { data: profiles, error: profilesErr } = await supabase
    .from("profiles")
    .select("id, role");
  assert.equal(profilesErr, null);
  assert.equal((profiles ?? []).length, 0, "Profiles leaked to public anon client!");
  console.log("PASS: RLS blocks unauthenticated read of profiles (0 rows)");

  // 6. Public anon write rejection across protected tables
  const { error: prodInsertErr } = await supabase.from("products").insert({
    name: "Unauthorized Test",
    slug: "unauthorized-test",
    brand_id: "11111111-1111-4111-8111-111111111111",
    selling_price: 999,
  });
  assert.ok(prodInsertErr, "Anon product insert should have been rejected by RLS");
  console.log("PASS: RLS rejects anon insert on products");

  const { error: brandInsertErr } = await supabase.from("brands").insert({
    name: "Unauthorized Brand",
    slug: "unauthorized-brand",
  });
  assert.ok(brandInsertErr, "Anon brand insert should have been rejected by RLS");
  console.log("PASS: RLS rejects anon insert on brands");

  const { error: settingsUpdateErr } = await supabase
    .from("store_settings")
    .update({ store_name: "Hacked" })
    .eq("id", 1);
  // Either error or 0 rows affected; verify store_name unchanged
  const { data: settingsAfter } = await supabase
    .from("store_settings")
    .select("store_name")
    .eq("id", 1)
    .single();
  assert.equal(settingsAfter?.store_name, settings.store_name);
  console.log(
    "PASS: RLS prevents anon update on store_settings",
    settingsUpdateErr ? `(${settingsUpdateErr.message})` : "(0 rows modified)"
  );

  // 7. Storage anon upload rejection
  const { error: uploadErr } = await supabase.storage
    .from("brand-shopee-media")
    .upload(`products/unauth-${Date.now()}.txt`, Buffer.from("test"), {
      contentType: "text/plain",
    });
  assert.ok(uploadErr, "Anon storage upload should have been rejected by RLS");
  console.log("PASS: Storage RLS rejects anon upload to brand-shopee-media");
}

run().catch((err) => {
  console.error("LIVE TEST FAILED:", err);
  process.exit(1);
});
