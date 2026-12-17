import { CustomerShell } from "@/components/layout/CustomerShell";
import { CatalogueClient } from "@/components/products/CatalogueClient";
import {
  getServerActivePromotions,
  getServerAvailableProducts,
  getServerBrands,
  getServerStoreSettings,
} from "@/lib/services/server-data";
import type { ProductSizeCode } from "@/types/database";

export const dynamic = "force-dynamic";

interface ProductsPageProps {
  searchParams: Promise<{
    q?: string;
    brand?: string;
    price?: string;
    size?: ProductSizeCode;
    collection?: string;
  }>;
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const params = await searchParams;
  const [storeSettings, promotions, brands, products] = await Promise.all([
    getServerStoreSettings(),
    getServerActivePromotions(),
    getServerBrands(),
    getServerAvailableProducts(),
  ]);

  const bannerPromo = promotions.find((p) => p.is_banner) ?? promotions[0] ?? null;

  return (
    <CustomerShell storeSettings={storeSettings} bannerPromo={bannerPromo}>
      <CatalogueClient
        initialProducts={products}
        brands={brands}
        initialSearch={params.q ?? ""}
        initialBrand={params.brand}
        initialPrice={params.price}
        initialSize={params.size}
        initialCollection={params.collection}
      />
    </CustomerShell>
  );
}
