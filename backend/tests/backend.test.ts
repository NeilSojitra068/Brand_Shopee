import test from "node:test";
import assert from "node:assert/strict";
import {
  hasValidImageSignature,
  isValidUuid,
  validateBrandPayload,
  validateProductPayload,
  validateProductStatusValue,
  validatePromotionPayload,
  validateStoreSettingsPayload,
  validateUploadMetadata,
} from "../src/lib/validation.ts";
import { slugify } from "../src/lib/constants.ts";
import {
  extractManagedStoragePath,
  MEDIA_BUCKET,
} from "../src/lib/storage-utils.ts";

const SAMPLE_BRAND_UUID = "11111111-1111-4111-8111-111111111111";

test("validateProductPayload accepts valid product with sizes and images", () => {
  const res = validateProductPayload({
    name: "Ivory Chanderi Kurti",
    brand_id: SAMPLE_BRAND_UUID,
    selling_price: 2499,
    original_price: 3299,
    description: "Soft Chanderi silk kurti",
    fabric: "Chanderi",
    colour: "Ivory",
    style: "Straight",
    collection: "Festive",
    status: "available",
    is_featured: true,
    sizes: [
      { size: "S", bust_inches: 36, is_available: true },
      { size: "M", bust_inches: 38, is_available: false },
    ],
    images: [
      {
        image_url: `https://example.supabase.co/storage/v1/object/public/${MEDIA_BUCKET}/products/1.webp`,
        storage_path: "products/1.webp",
        is_cover: true,
        sort_order: 0,
      },
    ],
  });

  assert.equal(res.ok, true);
  if (res.ok) {
    assert.equal(res.data.sizes.length, 2);
    assert.equal(res.data.images[0].is_cover, true);
  }
});

test("validateProductPayload rejects original_price < selling_price and duplicate sizes", () => {
  const badPrice = validateProductPayload({
    name: "Test Kurti",
    brand_id: SAMPLE_BRAND_UUID,
    selling_price: 2000,
    original_price: 1500,
    status: "available",
    sizes: [],
    images: [],
  });
  assert.equal(badPrice.ok, false);

  const dupSize = validateProductPayload({
    name: "Test Kurti",
    brand_id: SAMPLE_BRAND_UUID,
    selling_price: 2000,
    status: "available",
    sizes: [
      { size: "M", bust_inches: 38, is_available: true },
      { size: "M", bust_inches: 38, is_available: false },
    ],
    images: [],
  });
  assert.equal(dupSize.ok, false);
});

test("validateProductStatusValue only allows valid statuses", () => {
  assert.equal(validateProductStatusValue("available"), true);
  assert.equal(validateProductStatusValue("sold"), true);
  assert.equal(validateProductStatusValue("hidden"), true);
  assert.equal(validateProductStatusValue("draft"), true);
  assert.equal(validateProductStatusValue("archived"), false);
});

test("validateBrandPayload validates name and is_active", () => {
  const res = validateBrandPayload({
    name: "Biba",
    tagline: "Festive Craft",
    is_featured: true,
    is_active: false,
    display_order: 2,
  });
  assert.equal(res.ok, true);
  if (res.ok) {
    assert.equal(res.data.is_active, false);
  }
});

test("validatePromotionPayload rejects end_date before start_date", () => {
  const badDates = validatePromotionPayload({
    title: "Festive Sale",
    status: "published",
    start_date: "2026-12-20T00:00:00Z",
    end_date: "2026-12-10T00:00:00Z",
  });
  assert.equal(badDates.ok, false);
});

test("validateStoreSettingsPayload requires store_name", () => {
  const bad = validateStoreSettingsPayload({ store_name: "A" });
  assert.equal(bad.ok, false);
});

test("validateUploadMetadata and hasValidImageSignature enforce safe uploads", () => {
  assert.equal(
    validateUploadMetadata("image/webp", 1024, "products", "kurti.webp").ok,
    true
  );
  assert.equal(
    validateUploadMetadata("image/svg+xml", 1024, "products", "x.svg").ok,
    false
  );
  assert.equal(
    validateUploadMetadata("image/png", 15 * 1024 * 1024, "products", "big.png")
      .ok,
    false
  );
  assert.equal(
    validateUploadMetadata("image/png", 1024, "../etc", "x.png").ok,
    false
  );

  const pngBytes = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
  const badBytes = Buffer.from("not-an-image-file");
  assert.equal(hasValidImageSignature(pngBytes), true);
  assert.equal(hasValidImageSignature(badBytes), false);
});

test("extractManagedStoragePath and utility helpers behave safely", () => {
  assert.equal(isValidUuid(SAMPLE_BRAND_UUID), true);
  assert.equal(isValidUuid("not-a-uuid"), false);
  assert.equal(slugify("W & Biba Festive!"), "w-biba-festive");
  assert.equal(
    extractManagedStoragePath(
      `https://example.supabase.co/storage/v1/object/public/${MEDIA_BUCKET}/brands/logo.webp`,
      "brands"
    ),
    "brands/logo.webp"
  );
  assert.equal(
    extractManagedStoragePath(
      `https://example.supabase.co/storage/v1/object/public/${MEDIA_BUCKET}/products/p.webp`,
      "brands"
    ),
    null
  );
});
