import { notFound } from "next/navigation";
import { CustomerShell } from "@/components/layout/CustomerShell";
import { CatalogueClient } from "@/components/products/CatalogueClient";
import {
  getServerActivePromotions,
  getServerAvailableProducts,
  getServerBrands,
  getServerStoreSettings,
} from "@/lib/services/server-data";

export const dynamic = "force-dynamic";

interface BrandDetailPageProps {
  params: Promise<{ slug: string }>;
}

export default async function BrandDetailPage({
  params,
}: BrandDetailPageProps) {
  const { slug } = await params;

  const [storeSettings, promotions, brands, products] = await Promise.all([
    getServerStoreSettings(),
    getServerActivePromotions(),
    getServerBrands(),
    getServerAvailableProducts(),
  ]);

  const brand = brands.find((b) => b.slug === slug);
  if (!brand) {
    notFound();
  }

  const bannerPromo = promotions.find((p) => p.is_banner) ?? promotions[0] ?? null;

  return (
    <CustomerShell storeSettings={storeSettings} bannerPromo={bannerPromo}>
      <div className="px-gutter-lg pt-gutter-lg">
        <div className="p-gutter-xl rounded-sm bg-light-surface-container-low border border-light-outline-variant/60 flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm uppercase tracking-widest text-light-primary">
            {brand.tagline ?? "Featured Brand"}
          </span>
          <h1 className="font-headline text-headline-lg-mobile text-light-on-surface">
            {brand.name}
          </h1>
          {brand.description && (
            <p className="font-body text-body-md text-light-on-surface-variant max-w-prose">
              {brand.description}
            </p>
          )}
        </div>
      </div>

      <CatalogueClient
        initialProducts={products}
        brands={brands}
        initialBrand={brand.slug}
        pageTitle={`${brand.name} Collection`}
      />
    </CustomerShell>
  );
}
