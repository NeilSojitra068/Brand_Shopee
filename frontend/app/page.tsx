import Link from "next/link";
import {
  ArrowRight,
  MapPin,
  Clock,
  Phone,
  Navigation,
  MessageCircle,
  Instagram,
  Users,
} from "lucide-react";
import { CustomerShell } from "@/components/layout/CustomerShell";
import { SafeEditorialImage } from "@/components/common/SafeEditorialImage";
import { ProductGrid } from "@/components/products/ProductGrid";
import { EmptyState } from "@/components/common/States";
import { PRICE_RANGES } from "@/lib/constants";
import {
  getServerActivePromotions,
  getServerAvailableProducts,
  getServerBrands,
  getServerStoreSettings,
} from "@/lib/services/server-data";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [storeSettings, promotions, brands, products] = await Promise.all([
    getServerStoreSettings(),
    getServerActivePromotions(),
    getServerBrands(),
    getServerAvailableProducts(),
  ]);

  const bannerPromo = promotions.find((p) => p.is_banner) ?? promotions[0] ?? null;
  const featuredBrands = brands.filter((b) => b.is_featured).slice(0, 4);
  const displayBrands =
    featuredBrands.length > 0 ? featuredBrands : brands.slice(0, 4);

  const newArrivals = products.slice(0, 4);
  const featuredKurtis = products.filter((p) => p.is_featured).slice(0, 4);
  const currentOffer = promotions[0] ?? null;

  const heroImage =
    featuredKurtis[0]?.images?.find((i) => i.is_cover)?.image_url ??
    featuredKurtis[0]?.images?.[0]?.image_url ??
    newArrivals[0]?.images?.find((i) => i.is_cover)?.image_url ??
    newArrivals[0]?.images?.[0]?.image_url ??
    bannerPromo?.image_url ??
    null;

  return (
    <CustomerShell storeSettings={storeSettings} bannerPromo={bannerPromo}>
      <div className="flex flex-col gap-section pb-gutter-xl">
        {/* 3. Editorial Hero Section */}
        <section className="relative w-full">
          <div className="relative aspect-[3/4] md:aspect-[16/9] w-full overflow-hidden bg-light-surface-container">
            <SafeEditorialImage
              src={heroImage}
              alt="Woman wearing an ivory and gold Chanderi silk kurti from Brand Shopee"
              className="w-full h-full object-cover object-top"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-light-on-surface/90 via-light-on-surface/50 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-gutter-xl text-light-on-primary flex flex-col gap-gutter-sm">
              <span className="font-label text-label-sm uppercase tracking-widest text-light-on-primary">
                NEW SEASON · W · BIBA · WISHFUL
              </span>
              <h1 className="font-display text-display-lg-mobile md:text-display-lg text-balance">
                Grace in Every <span className="italic font-normal">Weave</span>
              </h1>
              <p className="font-body text-body-md text-light-on-primary/95 max-w-prose text-pretty">
                Curated kurtis &amp; festive sets. Browse online, experience the
                fabric in our boutique.
              </p>
              <div className="pt-gutter-sm flex flex-wrap items-center gap-gutter-md">
                <Link
                  href="/products"
                  className="inline-flex items-center justify-center min-h-[44px] px-gutter-xl py-gutter-md rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg uppercase tracking-wider transition-colors duration-state-change hover:bg-light-primary-container"
                >
                  Explore Catalogue
                </Link>
                <Link
                  href="/store"
                  className="inline-flex items-center justify-center min-h-[44px] px-gutter-sm py-gutter-sm border-b border-light-on-primary text-light-on-primary font-label text-label-md uppercase tracking-wider"
                >
                  Visit Boutique
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 4. New Arrivals */}
        <section id="new-arrivals" className="px-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-baseline justify-between">
            <div>
              <span className="font-label text-label-sm uppercase text-light-primary block">
                Just Landed In Store
              </span>
              <h2 className="font-headline text-headline-lg-mobile text-light-on-surface">
                New Arrivals
              </h2>
            </div>
            <Link
              href="/products"
              className="font-label text-label-md uppercase border-b border-light-on-surface text-light-on-surface pb-0.5 hover:text-light-primary hover:border-light-primary"
            >
              View All
            </Link>
          </div>

          {newArrivals.length > 0 ? (
            <ProductGrid products={newArrivals} />
          ) : (
            <EmptyState
              title="New Arrivals Coming Soon"
              description="Our boutique racks are being refreshed. Check back shortly or visit our store."
            />
          )}
        </section>

        {/* 5. Featured Brands */}
        <section className="px-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-baseline justify-between">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Featured Brands
            </h2>
            <Link
              href="/brands"
              className="font-label text-label-md uppercase border-b border-light-on-surface text-light-on-surface pb-0.5 hover:text-light-primary hover:border-light-primary"
            >
              All Brands
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-md">
            {displayBrands.map((brand) => (
              <Link
                key={brand.id}
                href={`/brands/${brand.slug}`}
                className="p-gutter-lg bg-light-surface-container-low rounded-sm border border-light-outline-variant/60 flex flex-col items-center justify-center text-center gap-gutter-xs hover:bg-light-surface-container transition-colors duration-state-change"
              >
                {brand.logo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={brand.logo_url}
                    alt={brand.name}
                    className="h-8 w-auto object-contain mb-1"
                  />
                ) : (
                  <span className="font-headline text-headline-md tracking-widest text-light-on-surface">
                    {brand.name}
                  </span>
                )}
                <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                  {brand.tagline ?? "Collection"}
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* 6. Explore Collections */}
        <section className="px-gutter-lg flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-lg-mobile text-light-on-surface">
            Explore Collections
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
            <Link
              href="/products?collection=Festive%20Chanderi%20%26%20Silk"
              className="relative aspect-[4/3] rounded-sm overflow-hidden bg-light-surface-container group"
            >
              <SafeEditorialImage
                src={
                  products.find((p) => p.collection === "Festive Chanderi & Silk")
                    ?.images?.[0]?.image_url ?? null
                }
                alt="Festive Silk and Chanderi Collection"
                className="w-full h-full object-cover transition-transform duration-surface-enter group-hover:scale-[1.02]"
                fallbackLabel="Festive Chanderi & Silk"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-light-on-surface/90 via-light-on-surface/40 to-transparent" />
              <div className="absolute bottom-0 inset-x-0 p-gutter-xl text-light-on-primary">
                <span className="font-label text-label-sm uppercase tracking-widest text-light-on-primary block">
                  CURATED IN STORE
                </span>
                <h3 className="font-headline text-headline-md mt-gutter-xs">
                  Festive Chanderi &amp; Silk
                </h3>
              </div>
            </Link>

            <div className="grid grid-cols-2 gap-gutter-md">
              <Link
                href="/products?collection=Workwear%20Cotton"
                className="p-gutter-lg bg-light-surface-container-low rounded-sm border border-light-outline-variant/60 flex flex-col justify-between min-h-[140px] hover:bg-light-surface-container transition-colors"
              >
                <span className="font-label text-label-sm uppercase text-light-primary">
                  Everyday
                </span>
                <div>
                  <h3 className="font-headline text-headline-md text-light-on-surface">
                    Workwear Cotton
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant mt-gutter-xs">
                    Breathable straight cuts
                  </p>
                </div>
              </Link>

              <Link
                href="/products?collection=Flared%20Anarkalis"
                className="p-gutter-lg bg-light-secondary-container rounded-sm flex flex-col justify-between min-h-[140px] hover:opacity-95 transition-opacity"
              >
                <span className="font-label text-label-sm uppercase text-light-on-secondary-container">
                  Occasion
                </span>
                <div>
                  <h3 className="font-headline text-headline-md text-light-on-secondary-container">
                    Flared Anarkalis
                  </h3>
                  <p className="font-body text-body-sm text-light-on-secondary-container/80 mt-gutter-xs">
                    Biba &amp; Wishful exclusives
                  </p>
                </div>
              </Link>
            </div>
          </div>
        </section>

        {/* 7. Shop by Price */}
        <section className="px-gutter-lg flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Shop by Price
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm">
            {PRICE_RANGES.map((range, idx) => (
              <Link
                key={range.id}
                href={`/products?price=${range.id}`}
                className={`min-h-12 px-gutter-md py-gutter-sm rounded-sm border border-light-outline-variant bg-light-surface-container-lowest flex items-center justify-between hover:bg-light-surface-container transition-colors ${
                  idx === PRICE_RANGES.length - 1 ? "col-span-2 sm:col-span-2" : ""
                }`}
              >
                <span className="font-body text-body-md font-medium tabular-nums">
                  {range.label}
                </span>
                <ArrowRight className="w-[18px] h-[18px] text-light-on-surface-variant shrink-0" />
              </Link>
            ))}
          </div>
        </section>

        {/* 8. Featured Kurtis */}
        {featuredKurtis.length > 0 && (
          <section className="px-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-baseline justify-between">
              <div>
                <span className="font-label text-label-sm uppercase text-light-primary block">
                  Stylist Picks
                </span>
                <h2 className="font-headline text-headline-lg-mobile text-light-on-surface">
                  Featured Kurtis
                </h2>
              </div>
              <Link
                href="/products"
                className="font-label text-label-md uppercase border-b border-light-on-surface text-light-on-surface pb-0.5 hover:text-light-primary hover:border-light-primary"
              >
                Explore All
              </Link>
            </div>
            <ProductGrid products={featuredKurtis} />
          </section>
        )}

        {/* 9. Current Offers */}
        {currentOffer && (
          <section className="px-gutter-lg">
            <div className="p-gutter-xl bg-light-tertiary text-light-on-tertiary rounded-sm flex flex-col gap-gutter-sm">
              <span className="font-label text-label-sm uppercase tracking-widest text-light-on-tertiary/80">
                {currentOffer.badge_text ?? "THIS WEEK ONLY · IN BOUTIQUE"}
              </span>
              <h2 className="font-headline text-headline-lg-mobile text-balance">
                {currentOffer.title}
              </h2>
              {currentOffer.description && (
                <p className="font-body text-body-md text-light-on-tertiary/85 max-w-prose">
                  {currentOffer.description}
                </p>
              )}
              <div className="pt-gutter-sm">
                <Link
                  href="/offers"
                  className="inline-flex items-center gap-gutter-xs border-b border-light-on-tertiary pb-1 font-label text-label-md uppercase tracking-wider hover:opacity-90"
                >
                  View All Offers
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* 10. Visit Our Store & 11. Stay Connected */}
        <section id="visit-store" className="px-gutter-lg flex flex-col gap-gutter-md">
          <div className="rounded-sm overflow-hidden border border-light-outline-variant bg-light-surface-container-low grid grid-cols-1 md:grid-cols-2">
            <div className="aspect-video md:aspect-auto w-full overflow-hidden bg-light-surface-container">
              <SafeEditorialImage
                src={storeSettings.store_image_url}
                alt={`${storeSettings.store_name} boutique interior`}
                className="w-full h-full object-cover"
                fallbackLabel={storeSettings.store_name}
              />
            </div>

            <div className="p-gutter-xl flex flex-col justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-md">
                <div>
                  <span className="font-label text-label-sm uppercase text-light-primary">
                    Physical Boutique
                  </span>
                  <h2 className="font-headline text-headline-md text-light-on-surface mt-gutter-xs">
                    Visit {storeSettings.store_name}
                  </h2>
                </div>

                <div className="flex flex-col gap-gutter-sm text-body-md text-light-on-surface-variant">
                  <p className="flex items-start gap-gutter-sm">
                    <MapPin className="w-[18px] h-[18px] text-light-primary shrink-0 mt-0.5" />
                    <span>{storeSettings.address}</span>
                  </p>
                  <p className="flex items-center gap-gutter-sm">
                    <Clock className="w-[18px] h-[18px] text-light-primary shrink-0" />
                    <span>
                      {storeSettings.working_days} · {storeSettings.opening_time}{" "}
                      – {storeSettings.closing_time} (
                      {storeSettings.weekly_holiday} Closed)
                    </span>
                  </p>
                  {storeSettings.phone.trim() && (
                    <a
                      href={`tel:${storeSettings.phone.replace(/\s+/g, "")}`}
                      className="flex items-center gap-gutter-sm tabular-nums hover:text-light-primary"
                    >
                      <Phone className="w-[18px] h-[18px] text-light-primary shrink-0" />
                      <span>{storeSettings.phone}</span>
                    </a>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm pt-gutter-xs">
                <a
                  href={storeSettings.google_maps_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-gutter-sm min-h-[44px] px-gutter-lg py-gutter-sm rounded-sm bg-light-primary text-light-on-primary font-label text-label-md uppercase tracking-wider hover:bg-light-primary-container"
                >
                  <Navigation className="w-4 h-4" />
                  Get Directions
                </a>
                <a
                  href={`https://wa.me/${storeSettings.whatsapp_number.replace(/\D/g, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-gutter-sm min-h-[44px] px-gutter-lg py-gutter-sm rounded-sm border border-light-on-surface text-light-on-surface font-label text-label-md uppercase tracking-wider hover:bg-light-surface-container"
                >
                  <MessageCircle className="w-4 h-4" />
                  WhatsApp Store
                </a>
              </div>
            </div>
          </div>

          {/* Stay Connected with Brand Shopee */}
          <div className="p-gutter-xl bg-light-surface-container rounded-sm flex flex-col gap-gutter-md text-center items-center">
            <h3 className="font-headline text-headline-md text-light-on-surface">
              Stay Connected with {storeSettings.store_name}
            </h3>
            <p className="font-body text-body-sm text-light-on-surface-variant max-w-md">
              Get first-look alerts when new W, Biba, Wishful, and Jaipore
              arrivals hit our racks.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm w-full max-w-md">
              <a
                href={storeSettings.instagram_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-gutter-xs min-h-[44px] px-gutter-md rounded-sm bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-md uppercase hover:bg-light-surface-container-low"
              >
                <Instagram className="w-4 h-4" />
                Visit Instagram
              </a>
              <a
                href={storeSettings.whatsapp_community_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-gutter-xs min-h-[44px] px-gutter-md rounded-sm bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-md uppercase hover:bg-light-surface-container-low"
              >
                <Users className="w-4 h-4" />
                Join WhatsApp Community
              </a>
            </div>
          </div>
        </section>
      </div>
    </CustomerShell>
  );
}
