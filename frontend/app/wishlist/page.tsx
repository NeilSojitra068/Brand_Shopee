"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { getWishlistProducts } from "@/lib/services/wishlist";
import { getStoreSettings } from "@/lib/services/store-settings";
import { DEV_STORE_SETTINGS } from "@/lib/dev-fallback";
import { CustomerShell } from "@/components/layout/CustomerShell";
import { ProductGrid } from "@/components/products/ProductGrid";
import {
  EmptyState,
  ErrorState,
  ProductGridSkeleton,
} from "@/components/common/States";
import type { Product, StoreSettings } from "@/types/database";

export default function WishlistPage() {
  const [storeSettings, setStoreSettings] =
    useState<StoreSettings>(DEV_STORE_SETTINGS);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [settings, items] = await Promise.all([
        getStoreSettings(),
        getWishlistProducts(),
      ]);
      setStoreSettings(settings);
      setProducts(items);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load your wishlist."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  function handleWishlistToggle(productId: string, saved: boolean) {
    if (!saved) {
      setProducts((prev) => prev.filter((p) => p.id !== productId));
    }
  }

  return (
    <CustomerShell storeSettings={storeSettings}>
      <div className="px-gutter-lg pt-gutter-lg pb-gutter-xl flex flex-col gap-gutter-lg">
        <div className="flex items-baseline justify-between">
          <div>
            <span className="font-label text-label-sm uppercase tracking-widest text-light-primary">
              Saved on This Device
            </span>
            <h1 className="font-headline text-headline-lg-mobile text-light-on-surface">
              My Wishlist
            </h1>
          </div>
          {!loading && (
            <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
              {products.length} item{products.length === 1 ? "" : "s"}
            </span>
          )}
        </div>

        {loading ? (
          <ProductGridSkeleton count={4} />
        ) : error ? (
          <ErrorState message={error} onRetry={loadData} />
        ) : products.length === 0 ? (
          <EmptyState
            title="Your wishlist is empty"
            description="Tap the heart icon on any kurti or ethnic set to save it on this device for your next boutique visit."
            action={
              <Link
                href="/products"
                className="inline-flex items-center justify-center gap-gutter-xs min-h-[44px] px-gutter-xl rounded-sm bg-light-primary text-light-on-primary font-label text-label-md uppercase tracking-wider"
              >
                <Heart className="w-4 h-4" />
                Explore Catalogue
              </Link>
            }
          />
        ) : (
          <ProductGrid
            products={products}
            wishlistIds={products.map((p) => p.id)}
            onWishlistToggle={handleWishlistToggle}
          />
        )}
      </div>
    </CustomerShell>
  );
}
