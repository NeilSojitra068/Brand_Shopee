import { createClient } from "@/lib/supabase/client";
import { adminFetch } from "@/lib/api-client";
import { DEV_PRODUCTS } from "@/lib/dev-fallback";
import { matchesPriceRange } from "@/lib/constants";
import type {
  DashboardStats,
  Product,
  ProductSizeCode,
  ProductStatus,
} from "@/types/database";

export interface ProductFilterParams {
  search?: string;
  brandSlug?: string;
  brandId?: string;
  sizes?: ProductSizeCode[];
  priceRanges?: string[];
  collection?: string;
  featuredOnly?: boolean;
  sort?: "newest" | "price-asc" | "price-desc";
  page?: number;
  pageSize?: number;
}

export interface ProductSizeInput {
  size: ProductSizeCode;
  bust_inches: number;
  is_available: boolean;
}

export interface ProductImageInput {
  image_url: string;
  storage_path: string | null;
  is_cover: boolean;
  sort_order: number;
}

export interface SaveProductInput {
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
  sizes: ProductSizeInput[];
  images: ProductImageInput[];
}

function normalizeProduct(raw: Product): Product {
  const images = [...(raw.images ?? [])].sort((a, b) => {
    if (a.is_cover !== b.is_cover) return a.is_cover ? -1 : 1;
    return a.sort_order - b.sort_order;
  });
  return {
    ...raw,
    images,
    sizes: raw.sizes ?? [],
  };
}

export async function getPublicProducts(
  params: ProductFilterParams = {}
): Promise<{ products: Product[]; total: number }> {
  const supabase = createClient();

  if (!supabase) {
    let items = DEV_PRODUCTS.filter((p) => p.status === "available");

    if (params.search) {
      const q = params.search.toLowerCase();
      items = items.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand?.name.toLowerCase().includes(q) ||
          p.fabric?.toLowerCase().includes(q) ||
          p.colour?.toLowerCase().includes(q)
      );
    }

    if (params.brandSlug) {
      items = items.filter((p) => p.brand?.slug === params.brandSlug);
    }

    if (params.collection) {
      items = items.filter(
        (p) => p.collection?.toLowerCase() === params.collection?.toLowerCase()
      );
    }

    if (params.featuredOnly) {
      items = items.filter((p) => p.is_featured);
    }

    if (params.sizes && params.sizes.length > 0) {
      items = items.filter((p) =>
        p.sizes?.some(
          (s) => s.is_available && params.sizes!.includes(s.size)
        )
      );
    }

    if (params.priceRanges && params.priceRanges.length > 0) {
      items = items.filter((p) =>
        params.priceRanges!.some((rangeId) =>
          matchesPriceRange(p.selling_price, rangeId)
        )
      );
    }

    if (params.sort === "price-asc") {
      items = [...items].sort((a, b) => a.selling_price - b.selling_price);
    } else if (params.sort === "price-desc") {
      items = [...items].sort((a, b) => b.selling_price - a.selling_price);
    }

    const total = items.length;
    const page = params.page ?? 1;
    const pageSize = params.pageSize ?? 12;
    const start = (page - 1) * pageSize;

    return {
      products: items.slice(start, start + pageSize),
      total,
    };
  }

  let query = supabase
    .from("products")
    .select(
      `
      *,
      brand:brands(*),
      images:product_images(*),
      sizes:product_sizes(*)
    `
    )
    .eq("status", "available");

  if (params.featuredOnly) {
    query = query.eq("is_featured", true);
  }

  if (params.collection) {
    query = query.ilike("collection", params.collection);
  }

  if (params.sort === "price-asc") {
    query = query.order("selling_price", { ascending: true });
  } else if (params.sort === "price-desc") {
    query = query.order("selling_price", { ascending: false });
  } else {
    query = query.order("created_at", { ascending: false });
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);

  let items = (data as Product[])
    .filter((p) => p.brand && p.brand.is_active !== false)
    .map(normalizeProduct);

  if (params.search) {
    const q = params.search.toLowerCase();
    items = items.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.brand?.name.toLowerCase().includes(q) ||
        p.fabric?.toLowerCase().includes(q) ||
        p.colour?.toLowerCase().includes(q)
    );
  }

  if (params.brandSlug) {
    items = items.filter((p) => p.brand?.slug === params.brandSlug);
  }

  if (params.brandId) {
    items = items.filter((p) => p.brand_id === params.brandId);
  }

  if (params.sizes && params.sizes.length > 0) {
    items = items.filter((p) =>
      p.sizes?.some((s) => s.is_available && params.sizes!.includes(s.size))
    );
  }

  if (params.priceRanges && params.priceRanges.length > 0) {
    items = items.filter((p) =>
      params.priceRanges!.some((rangeId) =>
        matchesPriceRange(p.selling_price, rangeId)
      )
    );
  }

  const total = items.length;
  const page = params.page ?? 1;
  const pageSize = params.pageSize ?? 12;
  const start = (page - 1) * pageSize;

  return {
    products: items.slice(start, start + pageSize),
    total,
  };
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const supabase = createClient();

  if (!supabase) {
    return (
      DEV_PRODUCTS.find((p) => p.slug === slug && p.status === "available") ??
      null
    );
  }

  const { data, error } = await supabase
    .from("products")
    .select(
      `
      *,
      brand:brands(*),
      images:product_images(*),
      sizes:product_sizes(*)
    `
    )
    .eq("slug", slug)
    .eq("status", "available")
    .single();

  if (error || !data) return null;
  const prod = data as Product;
  if (!prod.brand || prod.brand.is_active === false) return null;
  return normalizeProduct(prod);
}

export async function getRelatedProducts(
  productId: string,
  brandId: string,
  limit = 4
): Promise<Product[]> {
  const supabase = createClient();

  if (!supabase) {
    return DEV_PRODUCTS.filter(
      (p) => p.id !== productId && p.status === "available"
    ).slice(0, limit);
  }

  const { data, error } = await supabase
    .from("products")
    .select(
      `
      *,
      brand:brands(*),
      images:product_images(*),
      sizes:product_sizes(*)
    `
    )
    .eq("status", "available")
    .neq("id", productId)
    .order("created_at", { ascending: false })
    .limit(limit + 4);

  if (error || !data) return [];

  const items = (data as Product[])
    .filter((p) => p.brand && p.brand.is_active !== false)
    .map(normalizeProduct);
  const sameBrand = items.filter((p) => p.brand_id === brandId);
  const others = items.filter((p) => p.brand_id !== brandId);
  return [...sameBrand, ...others].slice(0, limit);
}

// Owner Dashboard Operations
export async function getOwnerProducts(params?: {
  search?: string;
  status?: ProductStatus | "all";
}): Promise<Product[]> {
  const supabase = createClient();

  if (!supabase) {
    let items = [...DEV_PRODUCTS];
    if (params?.status && params.status !== "all") {
      items = items.filter((p) => p.status === params.status);
    }
    if (params?.search) {
      const q = params.search.toLowerCase();
      items = items.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand?.name.toLowerCase().includes(q)
      );
    }
    return items;
  }

  let query = supabase
    .from("products")
    .select(
      `
      *,
      brand:brands(*),
      images:product_images(*),
      sizes:product_sizes(*)
    `
    )
    .order("created_at", { ascending: false });

  if (params?.status && params.status !== "all") {
    query = query.eq("status", params.status);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);

  let items = (data as Product[])
    .filter((p) => p.brand && p.brand.is_active !== false)
    .map(normalizeProduct);
  if (params?.search) {
    const q = params.search.toLowerCase();
    items = items.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.brand?.name.toLowerCase().includes(q)
    );
  }
  return items;
}

export async function getOwnerProductById(id: string): Promise<Product | null> {
  const supabase = createClient();
  if (!supabase) {
    return DEV_PRODUCTS.find((p) => p.id === id) ?? null;
  }

  const { data, error } = await supabase
    .from("products")
    .select(
      `
      *,
      brand:brands(*),
      images:product_images(*),
      sizes:product_sizes(*)
    `
    )
    .eq("id", id)
    .single();

  if (error || !data) return null;
  const prod = data as Product;
  if (!prod.brand || prod.brand.is_active === false) return null;
  return normalizeProduct(prod);
}

export async function createProduct(input: SaveProductInput): Promise<Product> {
  const res = await adminFetch("/api/admin/products", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const payload = await res.json();
  if (!res.ok) {
    throw new Error(payload.error ?? "Failed to create product.");
  }
  return normalizeProduct(payload.product as Product);
}

export async function updateProduct(
  id: string,
  input: SaveProductInput
): Promise<Product> {
  const res = await adminFetch(`/api/admin/products/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const payload = await res.json();
  if (!res.ok) {
    throw new Error(payload.error ?? "Failed to update product.");
  }
  return normalizeProduct(payload.product as Product);
}

export async function updateProductStatus(
  id: string,
  status: ProductStatus
): Promise<void> {
  const res = await adminFetch(
    `/api/admin/products/${encodeURIComponent(id)}/status`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    }
  );
  const payload = await res.json();
  if (!res.ok) {
    throw new Error(payload.error ?? "Failed to update product status.");
  }
}

export async function deleteProductPermanently(id: string): Promise<void> {
  const res = await adminFetch(`/api/admin/products/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
  const payload = await res.json();
  if (!res.ok) {
    throw new Error(payload.error ?? "Failed to delete product.");
  }
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const supabase = createClient();

  if (!supabase) {
    return {
      totalProducts: DEV_PRODUCTS.length,
      availableProducts: DEV_PRODUCTS.filter((p) => p.status === "available")
        .length,
      soldProducts: DEV_PRODUCTS.filter((p) => p.status === "sold").length,
      hiddenProducts: DEV_PRODUCTS.filter((p) => p.status === "hidden").length,
      draftProducts: DEV_PRODUCTS.filter((p) => p.status === "draft").length,
      totalBrands: 4,
      activePromotions: 1,
    };
  }

  const [{ data: products }, { count: brandCount }, { data: promos }] =
    await Promise.all([
      supabase.from("products").select("status"),
      supabase.from("brands").select("id", { count: "exact", head: true }),
      supabase
        .from("promotions")
        .select("id, status, start_date, end_date")
        .eq("status", "published"),
    ]);

  const list = (products ?? []) as { status: ProductStatus }[];
  const now = new Date();
  const activePromotions = (promos ?? []).filter((p) => {
    const startOk = !p.start_date || new Date(p.start_date) <= now;
    const endOk = !p.end_date || new Date(p.end_date) >= now;
    return startOk && endOk;
  }).length;

  return {
    totalProducts: list.length,
    availableProducts: list.filter((p) => p.status === "available").length,
    soldProducts: list.filter((p) => p.status === "sold").length,
    hiddenProducts: list.filter((p) => p.status === "hidden").length,
    draftProducts: list.filter((p) => p.status === "draft").length,
    totalBrands: brandCount ?? 0,
    activePromotions,
  };
}
