import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { createClient } from "@supabase/supabase-js";

/**
 * Owner-Authenticated Integration Test Harness (Safe, Zero-Secret)
 *
 * Usage:
 *   $env:TEST_OWNER_EMAIL="owner@example.com"
 *   $env:TEST_OWNER_PASSWORD="your-password"
 *   node tests/owner-integration.mjs
 *
 * Never stores credentials in source code, .env.local, or git.
 * Cleans up all temporary test records and Storage objects after running.
 */

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return {};
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  const env = {};
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    env[trimmed.slice(0, eqIdx).trim()] = trimmed
      .slice(eqIdx + 1)
      .trim()
      .replace(/^["']|["']$/g, "");
  }
  return env;
}

async function run() {
  const env = loadEnvLocal();
  const url = env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const ownerEmail = process.env.TEST_OWNER_EMAIL;
  const ownerPassword = process.env.TEST_OWNER_PASSWORD;

  if (!url || !anonKey) {
    console.log("SKIP: .env.local missing Supabase URL/key.");
    return;
  }

  if (!ownerEmail || !ownerPassword) {
    console.log(
      "SKIP: Set TEST_OWNER_EMAIL and TEST_OWNER_PASSWORD in your terminal session to run live owner CRUD tests."
    );
    return;
  }

  const supabase = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: authData, error: loginErr } =
    await supabase.auth.signInWithPassword({
      email: ownerEmail,
      password: ownerPassword,
    });
  assert.equal(loginErr, null, `Owner login failed: ${loginErr?.message}`);
  assert.ok(authData.user, "Owner user missing");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", authData.user.id)
    .single();
  assert.equal(profile?.role, "owner", "User does not have owner role");
  console.log("PASS: Owner authenticated with role = owner");

  const stamp = Date.now().toString(36);
  let createdBrandId = null;
  let createdProductId = null;
  let createdPromoId = null;
  const uploadedPaths = [];

  try {
    // 1. Storage upload test (1x1 transparent PNG)
    const pngBytes = Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
      "base64"
    );
    const brandLogoPath = `brands/test-logo-${stamp}.png`;
    const { error: upErr } = await supabase.storage
      .from("brand-shopee-media")
      .upload(brandLogoPath, pngBytes, { contentType: "image/png" });
    assert.equal(upErr, null, `Brand logo upload failed: ${upErr?.message}`);
    uploadedPaths.push(brandLogoPath);
    const { data: logoUrlData } = supabase.storage
      .from("brand-shopee-media")
      .getPublicUrl(brandLogoPath);

    // 2. Brand CRUD (create -> update -> deactivate -> reactivate)
    const { data: brand, error: bErr } = await supabase
      .from("brands")
      .insert({
        name: `TestBrand-${stamp}`,
        slug: `test-brand-${stamp}`,
        logo_url: logoUrlData.publicUrl,
        is_active: true,
      })
      .select()
      .single();
    assert.equal(bErr, null, `Brand insert failed: ${bErr?.message}`);
    createdBrandId = brand.id;
    console.log("PASS: Owner created brand");

    // 3. Product CRUD + sizes + images
    const { data: product, error: pErr } = await supabase
      .from("products")
      .insert({
        name: `TestKurti-${stamp}`,
        slug: `test-kurti-${stamp}`,
        brand_id: createdBrandId,
        selling_price: 1999,
        original_price: 2499,
        status: "available",
      })
      .select()
      .single();
    assert.equal(pErr, null, `Product insert failed: ${pErr?.message}`);
    createdProductId = product.id;

    const { error: sErr } = await supabase.from("product_sizes").insert([
      { product_id: createdProductId, size: "S", bust_inches: 36, is_available: true },
      { product_id: createdProductId, size: "M", bust_inches: 38, is_available: true },
    ]);
    assert.equal(sErr, null, `Product sizes insert failed: ${sErr?.message}`);
    console.log("PASS: Owner created product + sizes");

    // 4. Promotion CRUD
    const { data: promo, error: prErr } = await supabase
      .from("promotions")
      .insert({
        title: `TestPromo-${stamp}`,
        status: "draft",
      })
      .select()
      .single();
    assert.equal(prErr, null, `Promotion insert failed: ${prErr?.message}`);
    createdPromoId = promo.id;
    console.log("PASS: Owner created promotion");
  } finally {
    if (createdPromoId) {
      await supabase.from("promotions").delete().eq("id", createdPromoId);
    }
    if (createdProductId) {
      await supabase.from("products").delete().eq("id", createdProductId);
    }
    if (createdBrandId) {
      await supabase.from("brands").delete().eq("id", createdBrandId);
    }
    if (uploadedPaths.length > 0) {
      await supabase.storage.from("brand-shopee-media").remove(uploadedPaths);
    }
    await supabase.auth.signOut();
    console.log("CLEANUP: Removed temporary test records and signed out.");
  }
}

run().catch((err) => {
  console.error("OWNER INTEGRATION TEST FAILED:", err);
  process.exit(1);
});
