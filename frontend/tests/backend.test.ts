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
} from "../lib/server/validation.ts";
import {
  calculateDiscountPercent,
  matchesPriceRange,
  slugify,
} from "../lib/constants.ts";
import {
  extractManagedStoragePath,
  MEDIA_BUCKET,
} from "../lib/server/storage-utils.ts";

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
        image_url: "https://example.supabase.co/storage/v1/object/public/brand-shopee-media/products/1.webp",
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

  const ok = validateStoreSettingsPayload({ store_name: "Brand Shopee" });
  assert.equal(ok.ok, true);
});

test("validateUploadMetadata enforces MIME type, extension, folder, and 12MB size limit", () => {
  assert.equal(validateUploadMetadata("image/webp", 500_000, "products", "photo.webp").ok, true);
  assert.equal(validateUploadMetadata("image/webp", 500_000, "products", "malware.exe").ok, false);
  assert.equal(validateUploadMetadata("application/pdf", 500_000, "products", "doc.pdf").ok, false);
  assert.equal(validateUploadMetadata("image/jpeg", 20 * 1024 * 1024, "products", "big.jpg").ok, false);
  assert.equal(validateUploadMetadata("image/png", 1024, "unknown", "a.png").ok, false);
});

test("hasValidImageSignature validates JPEG, PNG, and WebP magic bytes", () => {
  assert.equal(hasValidImageSignature(Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0])), true);
  assert.equal(hasValidImageSignature(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0])), true);
  assert.equal(hasValidImageSignature(Buffer.from("RIFF1234WEBP")), true);
  assert.equal(hasValidImageSignature(Buffer.from("not-an-image-script")), false);
});

test("matchesPriceRange uses non-overlapping boundaries", () => {
  assert.equal(matchesPriceRange(499, "under-500"), true);
  assert.equal(matchesPriceRange(500, "under-500"), false);
  assert.equal(matchesPriceRange(500, "500-1000"), true);
  assert.equal(matchesPriceRange(1000, "500-1000"), false);
  assert.equal(matchesPriceRange(1000, "1000-1500"), true);
  assert.equal(matchesPriceRange(5000, "5000-plus"), true);
});

test("helpers: isValidUuid, slugify, calculateDiscountPercent", () => {
  assert.equal(isValidUuid(SAMPLE_BRAND_UUID), true);
  assert.equal(isValidUuid("not-a-uuid"), false);
  assert.equal(slugify("Ivory Chanderi Kurti!"), "ivory-chanderi-kurti");
  assert.equal(calculateDiscountPercent(2499, 3299), 24);
  assert.equal(calculateDiscountPercent(2499, null), null);
});

test("extractManagedStoragePath validates bucket, folder, and rejects external/traversal URLs", () => {
  const validBrand = `https://xyz.supabase.co/storage/v1/object/public/${MEDIA_BUCKET}/brands/123.webp`;
  assert.equal(extractManagedStoragePath(validBrand, "brands"), "brands/123.webp");
  assert.equal(extractManagedStoragePath(validBrand, "promotions"), null);
  assert.equal(
    extractManagedStoragePath(
      `https://xyz.supabase.co/storage/v1/object/public/${MEDIA_BUCKET}/brands/../products/1.webp`,
      "brands"
    ),
    null
  );
  assert.equal(extractManagedStoragePath("https://lh3.googleusercontent.com/abc", "brands"), null);
  assert.equal(extractManagedStoragePath(null, "promotions"), null);
});
