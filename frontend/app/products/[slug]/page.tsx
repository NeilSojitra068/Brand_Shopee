import { notFound } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { DEV_PRODUCTS } from "@/lib/dev-fallback";
import { getServerStoreSettings } from "@/lib/services/server-data";
import { ProductDetailClient } from "@/components/products/ProductDetailClient";
import type { Product } from "@/types/database";

export const dynamic = "force-dynamic";

interface ProductDetailPageProps {
  params: Promise<{ slug: string }>;
}

export default async function ProductDetailPage({
  params,
}: ProductDetailPageProps) {
  const { slug } = await params;
  const supabase = await createServerSupabaseClient();

  let product: Product | null = null;
  let relatedProducts: Product[] = [];

  if (!supabase) {
    product =
      DEV_PRODUCTS.find((p) => p.slug === slug && p.status === "available") ??
      null;
    if (product) {
      relatedProducts = DEV_PRODUCTS.filter(
        (p) => p.id !== product!.id && p.status === "available"
      ).slice(0, 4);
    }
  } else {
    const { data } = await supabase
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

    if (data) {
      const raw = data as Product;
      product = {
        ...raw,
        images: [...(raw.images ?? [])].sort((a, b) => {
          if (a.is_cover !== b.is_cover) return a.is_cover ? -1 : 1;
          return a.sort_order - b.sort_order;
        }),
      };

      const { data: relData } = await supabase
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
        .neq("id", product.id)
        .limit(4);

      relatedProducts = (relData ?? []) as Product[];
    }
  }

  if (!product) {
    notFound();
  }

  const storeSettings = await getServerStoreSettings();

  return (
    <ProductDetailClient
      product={product}
      relatedProducts={relatedProducts}
      storeSettings={storeSettings}
    />
  );
}
