import Link from "next/link";
import { ArrowRight, Calendar } from "lucide-react";
import { CustomerShell } from "@/components/layout/CustomerShell";
import { EmptyState } from "@/components/common/States";
import {
  getServerActivePromotions,
  getServerStoreSettings,
} from "@/lib/services/server-data";

export const dynamic = "force-dynamic";

function formatDate(iso: string | null) {
  if (!iso) return null;
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default async function OffersPage() {
  const [storeSettings, promotions] = await Promise.all([
    getServerStoreSettings(),
    getServerActivePromotions(),
  ]);

  const bannerPromo = promotions.find((p) => p.is_banner) ?? promotions[0] ?? null;

  return (
    <CustomerShell storeSettings={storeSettings} bannerPromo={bannerPromo}>
      <div className="px-gutter-lg pt-gutter-lg pb-gutter-xl flex flex-col gap-gutter-xl">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm uppercase tracking-widest text-light-primary">
            In-Store Exclusives
          </span>
          <h1 className="font-headline text-headline-lg-mobile text-light-on-surface">
            Current Offers
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-prose">
            Active boutique promotions available at {storeSettings.store_name}.
          </p>
        </div>

        {promotions.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
            {promotions.map((promo) => {
              const start = formatDate(promo.start_date);
              const end = formatDate(promo.end_date);
              return (
                <article
                  key={promo.id}
                  className="rounded-sm overflow-hidden border border-light-outline-variant bg-light-surface-container-low flex flex-col"
                >
                  {promo.image_url && (
                    <div className="aspect-[16/9] bg-light-surface-container overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={promo.image_url}
                        alt={promo.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="p-gutter-xl flex flex-col gap-gutter-sm flex-1 justify-between">
                    <div className="flex flex-col gap-gutter-xs">
                      {promo.badge_text && (
                        <span className="font-label text-label-sm uppercase tracking-widest text-light-primary">
                          {promo.badge_text}
                        </span>
                      )}
                      <h2 className="font-headline text-headline-md text-light-on-surface">
                        {promo.title}
                      </h2>
                      {promo.description && (
                        <p className="font-body text-body-md text-light-on-surface-variant">
                          {promo.description}
                        </p>
                      )}
                      {(start || end) && (
                        <p className="flex items-center gap-gutter-xs font-body text-body-sm text-light-on-surface-variant pt-gutter-xs">
                          <Calendar className="w-4 h-4 text-light-primary" />
                          <span>
                            {start && end
                              ? `Valid ${start} – ${end}`
                              : end
                                ? `Valid until ${end}`
                                : `Starts ${start}`}
                          </span>
                        </p>
                      )}
                    </div>

                    <div className="pt-gutter-sm">
                      <Link
                        href={promo.link_url || "/products"}
                        className="inline-flex items-center gap-gutter-xs font-label text-label-md uppercase text-light-primary border-b border-light-primary pb-0.5"
                      >
                        Browse Eligible Styles
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <EmptyState
            title="No Active Offers Right Now"
            description="Visit our catalogue to explore the latest arrivals, or join our WhatsApp community for early offer alerts."
            action={
              <Link
                href="/products"
                className="inline-flex items-center justify-center min-h-[44px] px-gutter-xl rounded-sm bg-light-primary text-light-on-primary font-label text-label-md uppercase"
              >
                Explore Catalogue
              </Link>
            }
          />
        )}
      </div>
    </CustomerShell>
  );
}
