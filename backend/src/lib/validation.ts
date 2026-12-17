import type {
  ProductSizeCode,
  ProductStatus,
  PromotionStatus,
} from "../types/database.ts";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const VALID_SIZES = new Set<ProductSizeCode>([
  "XS",
  "S",
  "M",
  "L",
  "XL",
  "XXL",
  "XXXL",
]);

const VALID_PRODUCT_STATUSES = new Set<ProductStatus>([
  "available",
  "sold",
  "hidden",
  "draft",
]);

const VALID_PROMOTION_STATUSES = new Set<PromotionStatus>([
  "draft",
  "published",
  "inactive",
]);

export const ALLOWED_UPLOAD_FOLDERS = new Set([
  "products",
  "brands",
  "promotions",
  "store",
]);

export const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
]);

export const ALLOWED_IMAGE_EXTENSIONS = new Set([
  "jpg",
  "jpeg",
  "png",
  "webp",
  "heic",
  "heif",
]);

export const MAX_IMAGE_FILE_BYTES = 12 * 1024 * 1024; // 12MB

export function isValidUuid(value: unknown): value is string {
  return typeof value === "string" && UUID_REGEX.test(value.trim());
}

export interface ValidatedProductInput {
  name: string;
  brand_id: string;
  selling_price: number;
  original_price: number | null;
  description: string | null;
  fabric: string | null;
  colour: string | null;
  style: string | null;
  collection: string | null;
  status: ProductStatus;
  is_featured: boolean;
  sizes: {
    size: ProductSizeCode;
    bust_inches: number;
    is_available: boolean;
  }[];
  images: {
    image_url: string;
    storage_path: string | null;
    is_cover: boolean;
    sort_order: number;
  }[];
}

export function validateProductPayload(
  raw: unknown
): { ok: true; data: ValidatedProductInput } | { ok: false; error: string } {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "Invalid request body." };
  }
  const body = raw as Record<string, unknown>;

  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (name.length < 2 || name.length > 160) {
    return {
      ok: false,
      error: "Product name must be between 2 and 160 characters.",
    };
  }

  if (!isValidUuid(body.brand_id)) {
    return { ok: false, error: "A valid brand ID is required." };
  }

  const sellingPrice = Number(body.selling_price);
  if (!Number.isFinite(sellingPrice) || sellingPrice <= 0) {
    return {
      ok: false,
      error: "Selling price must be a positive number.",
    };
  }

  let originalPrice: number | null = null;
  if (
    body.original_price !== null &&
    body.original_price !== undefined &&
    body.original_price !== ""
  ) {
    originalPrice = Number(body.original_price);
    if (!Number.isFinite(originalPrice) || originalPrice < sellingPrice) {
      return {
        ok: false,
        error: "Original price must be greater than or equal to selling price.",
      };
    }
  }

  const status = body.status as ProductStatus;
  if (!VALID_PRODUCT_STATUSES.has(status)) {
    return { ok: false, error: "Invalid product status." };
  }

  const rawSizes = Array.isArray(body.sizes) ? body.sizes : [];
  const seenSizes = new Set<ProductSizeCode>();
  const sizes: ValidatedProductInput["sizes"] = [];

  for (const item of rawSizes) {
    if (!item || typeof item !== "object") {
      return { ok: false, error: "Invalid size entry." };
    }
    const s = item as Record<string, unknown>;
    const code = s.size as ProductSizeCode;
    if (!VALID_SIZES.has(code)) {
      return { ok: false, error: `Unsupported size: ${String(s.size)}` };
    }
    if (seenSizes.has(code)) {
      return { ok: false, error: `Duplicate size entry: ${code}` };
    }
    seenSizes.add(code);

    const bust = Number(s.bust_inches);
    if (!Number.isFinite(bust) || bust < 20 || bust > 70) {
      return {
        ok: false,
        error: `Bust measurement for ${code} must be between 20 and 70 inches.`,
      };
    }

    sizes.push({
      size: code,
      bust_inches: bust,
      is_available: Boolean(s.is_available),
    });
  }

  const rawImages = Array.isArray(body.images) ? body.images : [];
  if (rawImages.length > 10) {
    return { ok: false, error: "Maximum 10 images allowed per product." };
  }

  const images: ValidatedProductInput["images"] = [];
  for (let i = 0; i < rawImages.length; i++) {
    const img = rawImages[i] as Record<string, unknown>;
    const imageUrl =
      typeof img?.image_url === "string" ? img.image_url.trim() : "";
    if (!imageUrl || !/^https?:\/\//i.test(imageUrl)) {
      return { ok: false, error: "Each product image must have a valid URL." };
    }
    images.push({
      image_url: imageUrl,
      storage_path:
        typeof img.storage_path === "string" && img.storage_path.trim()
          ? img.storage_path.trim()
          : null,
      is_cover: Boolean(img.is_cover),
      sort_order: i,
    });
  }

  if (images.length > 0 && !images.some((img) => img.is_cover)) {
    images[0].is_cover = true;
  }

  const optStr = (val: unknown) =>
    typeof val === "string" && val.trim() ? val.trim() : null;

  return {
    ok: true,
    data: {
      name,
      brand_id: body.brand_id.trim(),
      selling_price: sellingPrice,
      original_price: originalPrice,
      description: optStr(body.description),
      fabric: optStr(body.fabric),
      colour: optStr(body.colour),
      style: optStr(body.style),
      collection: optStr(body.collection),
      status,
      is_featured: Boolean(body.is_featured),
      sizes,
      images,
    },
  };
}

export function validateProductStatusValue(
  status: unknown
): status is ProductStatus {
  return (
    typeof status === "string" &&
    VALID_PRODUCT_STATUSES.has(status as ProductStatus)
  );
}

export interface ValidatedBrandInput {
  name: string;
  tagline: string | null;
  description: string | null;
  logo_url: string | null;
  is_featured: boolean;
  is_active: boolean;
  display_order: number;
}

export function validateBrandPayload(
  raw: unknown
): { ok: true; data: ValidatedBrandInput } | { ok: false; error: string } {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "Invalid request body." };
  }
  const body = raw as Record<string, unknown>;
  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (name.length < 1 || name.length > 80) {
    return { ok: false, error: "Brand name must be 1–80 characters." };
  }

  const displayOrder = Number(body.display_order ?? 0);
  if (!Number.isFinite(displayOrder) || displayOrder < 0) {
    return { ok: false, error: "Display order must be 0 or greater." };
  }

  const optStr = (val: unknown) =>
    typeof val === "string" && val.trim() ? val.trim() : null;

  return {
    ok: true,
    data: {
      name,
      tagline: optStr(body.tagline),
      description: optStr(body.description),
      logo_url: optStr(body.logo_url),
      is_featured: Boolean(body.is_featured),
      is_active: body.is_active === undefined ? true : Boolean(body.is_active),
      display_order: Math.floor(displayOrder),
    },
  };
}

export interface ValidatedPromotionInput {
  title: string;
  description: string | null;
  badge_text: string | null;
  image_url: string | null;
  link_url: string | null;
  start_date: string | null;
  end_date: string | null;
  status: PromotionStatus;
  is_banner: boolean;
}

export function validatePromotionPayload(
  raw: unknown
):
  | { ok: true; data: ValidatedPromotionInput }
  | { ok: false; error: string } {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "Invalid request body." };
  }
  const body = raw as Record<string, unknown>;
  const title = typeof body.title === "string" ? body.title.trim() : "";
  if (title.length < 2 || title.length > 160) {
    return { ok: false, error: "Promotion title must be 2–160 characters." };
  }

  const status = body.status as PromotionStatus;
  if (!VALID_PROMOTION_STATUSES.has(status)) {
    return { ok: false, error: "Invalid promotion status." };
  }

  const optStr = (val: unknown) =>
    typeof val === "string" && val.trim() ? val.trim() : null;

  const startDate = optStr(body.start_date);
  const endDate = optStr(body.end_date);
  if (startDate && endDate && new Date(startDate) > new Date(endDate)) {
    return {
      ok: false,
      error: "End date must be on or after start date.",
    };
  }

  return {
    ok: true,
    data: {
      title,
      description: optStr(body.description),
      badge_text: optStr(body.badge_text),
      image_url: optStr(body.image_url),
      link_url: optStr(body.link_url),
      start_date: startDate,
      end_date: endDate,
      status,
      is_banner: Boolean(body.is_banner),
    },
  };
}

export function validateStoreSettingsPayload(raw: unknown) {
  if (!raw || typeof raw !== "object") {
    return { ok: false as const, error: "Invalid request body." };
  }
  const body = raw as Record<string, unknown>;
  const storeName =
    typeof body.store_name === "string" ? body.store_name.trim() : "";
  if (storeName.length < 2 || storeName.length > 120) {
    return {
      ok: false as const,
      error: "Store name must be 2–120 characters.",
    };
  }

  const str = (val: unknown) => (typeof val === "string" ? val.trim() : "");
  const optStr = (val: unknown) =>
    typeof val === "string" && val.trim() ? val.trim() : null;

  return {
    ok: true as const,
    data: {
      store_name: storeName,
      tagline: optStr(body.tagline),
      address: str(body.address),
      phone: str(body.phone),
      whatsapp_number: str(body.whatsapp_number),
      whatsapp_community_url: str(body.whatsapp_community_url),
      instagram_url: str(body.instagram_url),
      google_maps_url: str(body.google_maps_url),
      opening_time: str(body.opening_time) || "10:30 AM",
      closing_time: str(body.closing_time) || "8:30 PM",
      working_days: str(body.working_days) || "Tue – Sun",
      weekly_holiday: str(body.weekly_holiday) || "Monday",
      logo_url: optStr(body.logo_url),
      store_image_url: optStr(body.store_image_url),
    },
  };
}

export function validateUploadMetadata(
  mimeType: string,
  sizeBytes: number,
  folder: string,
  fileName?: string
): { ok: true } | { ok: false; error: string } {
  if (!ALLOWED_UPLOAD_FOLDERS.has(folder)) {
    return { ok: false, error: "Invalid upload folder." };
  }
  if (!ALLOWED_IMAGE_MIME_TYPES.has(mimeType)) {
    return {
      ok: false,
      error: "Unsupported image type. Allowed: JPG, PNG, WebP, HEIC.",
    };
  }
  if (fileName) {
    const ext = fileName.split(".").pop()?.toLowerCase() ?? "";
    if (!ALLOWED_IMAGE_EXTENSIONS.has(ext)) {
      return {
        ok: false,
        error: "Unsupported file extension. Allowed: .jpg, .jpeg, .png, .webp, .heic.",
      };
    }
  }
  if (sizeBytes <= 0 || sizeBytes > MAX_IMAGE_FILE_BYTES) {
    return {
      ok: false,
      error: "Image size must be between 1 byte and 12MB.",
    };
  }
  return { ok: true };
}

export function hasValidImageSignature(buffer: Buffer): boolean {
  if (buffer.length < 12) return false;
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return true;
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return true;
  }
  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return true;
  }
  // HEIC / HEIF: ....ftyp
  if (buffer.subarray(4, 8).toString("ascii") === "ftyp") {
    return true;
  }
  return false;
}
