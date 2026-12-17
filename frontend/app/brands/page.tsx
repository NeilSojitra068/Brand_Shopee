import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CustomerShell } from "@/components/layout/CustomerShell";
import { EmptyState } from "@/components/common/States";
import {
  getServerActivePromotions,
  getServerAvailableProducts,
  getServerBrands,
  getServerStoreSettings,
} from "@/lib/services/server-data";

export const dynamic = "force-dynamic";

export default async function BrandsPage() {
  const [storeSettings, promotions, brands, products] = await Promise.all([
    getServerStoreSettings(),
    getServerActivePromotions(),
    getServerBrands(),
    getServerAvailableProducts(),
  ]);

  const bannerPromo = promotions.find((p) => p.is_banner) ?? promotions[0] ?? null;

  const countMap = new Map<string, number>();
  for (const p of products) {
    countMap.set(p.brand_id, (countMap.get(p.brand_id) ?? 0) + 1);
  }

  return (
    <CustomerShell storeSettings={storeSettings} bannerPromo={bannerPromo}>
      <div className="px-gutter-lg pt-gutter-lg pb-gutter-xl flex flex-col gap-gutter-xl">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm uppercase tracking-widest text-light-primary">
            Curated Labels
          </span>
          <h1 className="font-headline text-headline-lg-mobile text-light-on-surface">
            Our Brands
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-prose">
            Explore authentic women&apos;s ethnic wear labels available at{" "}
            {storeSettings.store_name}.
          </p>
        </div>

        {brands.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
            {brands.map((brand) => {
              const count = countMap.get(brand.id) ?? 0;
              return (
                <Link
                  key={brand.id}
                  href={`/brands/${brand.slug}`}
                  className="p-gutter-xl bg-light-surface-container-low rounded-sm border border-light-outline-variant/60 flex flex-col justify-between gap-gutter-md hover:bg-light-surface-container transition-colors"
                >
                  <div className="flex items-start justify-between gap-gutter-md">
                    <div>
                      {brand.logo_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={brand.logo_url}
                          alt={brand.name}
                          className="h-9 w-auto object-contain mb-2"
                        />
                      ) : (
                        <h2 className="font-headline text-headline-md tracking-wider text-light-on-surface">
                          {brand.name}
                        </h2>
                      )}
                      {brand.tagline && (
                        <span className="font-label text-label-sm uppercase text-light-primary">
                          {brand.tagline}
                        </span>
                      )}
                    </div>
                    <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
                      {count} style{count === 1 ? "" : "s"}
                    </span>
                  </div>

                  {brand.description && (
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {brand.description}
                    </p>
                  )}

                  <span className="inline-flex items-center gap-1 font-label text-label-md uppercase text-light-primary">
                    Explore {brand.name}
                    <ArrowRight className="w-4 h-4" />
                  </span>
                </Link>
              );
            })}
          </div>
        ) : (
          <EmptyState
            title="Brands Coming Soon"
            description="We are updating our brand directory."
          />
        )}
      </div>
    </CustomerShell>
  );
}
