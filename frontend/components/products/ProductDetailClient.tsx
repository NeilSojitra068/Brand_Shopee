"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Share2, Store } from "lucide-react";
import { calculateDiscountPercent, formatINR } from "@/lib/constants";
import { ProductGallery } from "./ProductGallery";
import { WishlistButton } from "./WishlistButton";
import { ProductGrid } from "./ProductGrid";
import { useToast } from "@/components/common/ToastProvider";
import type { Product, StoreSettings } from "@/types/database";

interface ProductDetailClientProps {
  product: Product;
  relatedProducts: Product[];
  storeSettings: StoreSettings;
  isWishlisted?: boolean;
  wishlistIds?: string[];
}

export function ProductDetailClient({
  product,
  relatedProducts,
  storeSettings,
  isWishlisted = false,
  wishlistIds = [],
}: ProductDetailClientProps) {
  const { showToast } = useToast();
  const sizes = product.sizes ?? [];
  const firstAvailable = sizes.find((s) => s.is_available)?.size ?? null;
  const [selectedSize, setSelectedSize] = useState<string | null>(firstAvailable);

  const discount = calculateDiscountPercent(
    product.selling_price,
    product.original_price
  );

  async function handleShare() {
    const url = window.location.href;
    const text = `Check out ${product.name} at ${storeSettings.store_name}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: product.name, text, url });
      } else {
        await navigator.clipboard.writeText(url);
        showToast("Product link copied to clipboard.", "success");
      }
    } catch {
      // User cancelled share
    }
  }

  return (
    <div className="min-h-screen w-full max-w-md mx-auto md:max-w-3xl lg:max-w-5xl bg-light-surface flex flex-col pb-24">
      {/* Contextual Detail Header */}
      <header className="sticky top-0 z-30 bg-light-surface/95 backdrop-blur-sm border-b border-light-outline-variant/60 px-gutter-lg h-14 flex items-center justify-between">
        <Link
          href="/products"
          aria-label="Back to catalogue"
          className="inline-flex items-center justify-center w-11 h-11 -ml-2 text-light-on-surface hover:text-light-primary"
        >
          <ArrowLeft className="w-[22px] h-[22px]" />
        </Link>
        <Link
          href="/"
          className="font-label text-label-lg uppercase tracking-widest text-light-on-surface"
        >
          {storeSettings.store_name}
        </Link>
        <button
          type="button"
          onClick={handleShare}
          aria-label="Share product"
          className="inline-flex items-center justify-center w-11 h-11 -mr-2 text-light-on-surface hover:text-light-primary"
        >
          <Share2 className="w-[20px] h-[20px]" />
        </button>
      </header>

      <main className="flex-1 flex flex-col gap-gutter-xl md:grid md:grid-cols-2 md:gap-gutter-xl md:px-gutter-lg md:pt-gutter-lg">
        {/* Swipeable Product Image Gallery */}
        <div>
          <ProductGallery
            images={product.images ?? []}
            productName={product.name}
          />
        </div>

        <div className="flex flex-col gap-gutter-xl">
          {/* Product Identity & Price */}
          <section className="px-gutter-lg md:px-0 flex flex-col gap-gutter-md">
            <div className="flex items-start justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <Link
                  href={`/brands/${product.brand?.slug ?? ""}`}
                  className="font-label text-label-md uppercase tracking-widest text-light-primary hover:underline"
                >
                  {product.brand?.name ?? "Boutique"} · IN STORE
                </Link>
                <h1 className="font-headline text-headline-lg-mobile text-light-on-surface text-balance">
                  {product.name}
                </h1>
              </div>
              <div className="shrink-0">
                <WishlistButton
                  productId={product.id}
                  productName={product.name}
                  initialSaved={isWishlisted}
                />
              </div>
            </div>

            <div className="flex items-baseline gap-gutter-md flex-wrap">
              <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
                {formatINR(product.selling_price)}
              </span>
              {product.original_price &&
                product.original_price > product.selling_price && (
                  <span className="font-body text-body-md text-light-on-surface-variant line-through tabular-nums">
                    {formatINR(product.original_price)}
                  </span>
                )}
              {discount && (
                <span className="px-gutter-sm py-0.5 rounded-sm bg-light-tertiary-container text-light-on-tertiary-container font-label text-label-sm uppercase">
                  {discount}% OFF
                </span>
              )}
            </div>

            {product.description && (
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty max-w-prose">
                {product.description}
              </p>
            )}
          </section>

          {/* Available Sizes & Bust Measurements */}
          {sizes.length > 0 && (
            <section className="px-gutter-lg md:px-0 flex flex-col gap-gutter-sm">
              <div className="flex items-baseline justify-between">
                <h2 className="font-label text-label-md uppercase text-light-on-surface">
                  Available Sizes &amp; Bust (Inches)
                </h2>
                <span className="font-body text-body-sm text-success font-medium">
                  Available in store
                </span>
              </div>
              <div className="grid grid-cols-4 gap-gutter-sm">
                {sizes.map((s) => {
                  const isSelected = selectedSize === s.size && s.is_available;
                  if (!s.is_available) {
                    return (
                      <button
                        key={s.id}
                        type="button"
                        disabled
                        aria-label={`Size ${s.size} unavailable`}
                        className="p-gutter-sm rounded-sm border border-light-outline-variant/50 bg-light-surface-container text-light-on-surface-variant/50 flex flex-col items-center line-through cursor-not-allowed"
                      >
                        <span className="font-label text-label-md">{s.size}</span>
                        <span className="font-mono text-mono-md tabular-nums">
                          {s.bust_inches}&quot;
                        </span>
                      </button>
                    );
                  }

                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSelectedSize(s.size)}
                      aria-pressed={isSelected}
                      className={`p-gutter-sm rounded-sm border flex flex-col items-center transition-colors duration-state-change ${
                        isSelected
                          ? "border-light-primary bg-light-primary text-light-on-primary"
                          : "border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-primary"
                      }`}
                    >
                      <span className="font-label text-label-md">{s.size}</span>
                      <span className="font-mono text-mono-md tabular-nums">
                        {s.bust_inches}&quot;
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* Fabric, Colour & Style Details */}
          {(product.fabric || product.colour || product.style) && (
            <section className="px-gutter-lg md:px-0">
              <div className="p-gutter-lg rounded-sm bg-light-surface-container-low border border-light-outline-variant/60 grid grid-cols-3 gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm uppercase text-light-on-surface-variant">
                    Fabric
                  </span>
                  <span className="font-body text-body-md text-light-on-surface font-medium">
                    {product.fabric || "—"}
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm uppercase text-light-on-surface-variant">
                    Colour
                  </span>
                  <span className="font-body text-body-md text-light-on-surface font-medium">
                    {product.colour || "—"}
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm uppercase text-light-on-surface-variant">
                    Style
                  </span>
                  <span className="font-body text-body-md text-light-on-surface font-medium">
                    {product.style || "—"}
                  </span>
                </div>
              </div>
            </section>
          )}
        </div>
      </main>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="px-gutter-lg mt-gutter-xl flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            You May Also Like
          </h2>
          <ProductGrid products={relatedProducts} wishlistIds={wishlistIds} />
        </section>
      )}

      {/* Sticky Boutique Action Bar (No Cart/Checkout) */}
      <div className="fixed bottom-0 inset-x-0 z-40 bg-light-surface border-t border-light-outline-variant px-gutter-lg py-gutter-sm flex items-center gap-gutter-sm safe-area-bottom">
        <div className="w-full max-w-5xl mx-auto flex items-center gap-gutter-sm">
          <WishlistButton
            productId={product.id}
            productName={product.name}
            initialSaved={isWishlisted}
            variant="pill"
          />
          <Link
            href="/store"
            className="flex-[2] min-h-12 px-gutter-md rounded-sm bg-light-primary text-light-on-primary inline-flex items-center justify-center gap-gutter-xs hover:bg-light-primary-container transition-colors"
          >
            <Store className="w-[18px] h-[18px]" />
            <span className="font-label text-label-md uppercase">
              Visit Store to Try
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}
