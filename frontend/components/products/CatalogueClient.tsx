"use client";

import React, { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { matchesPriceRange } from "@/lib/constants";
import { ProductGrid } from "./ProductGrid";
import { ProductFilters, type FilterState } from "./ProductFilters";
import { EmptyState } from "@/components/common/States";
import { Button } from "@/components/common/Button";
import type { Brand, Product, ProductSizeCode } from "@/types/database";

interface CatalogueClientProps {
  initialProducts: Product[];
  brands: Brand[];
  wishlistIds?: string[];
  initialSearch?: string;
  initialBrand?: string;
  initialPrice?: string;
  initialSize?: ProductSizeCode;
  initialCollection?: string;
  pageTitle?: string;
}

const PAGE_SIZE = 12;

export function CatalogueClient({
  initialProducts,
  brands,
  wishlistIds = [],
  initialSearch = "",
  initialBrand,
  initialPrice,
  initialSize,
  initialCollection,
  pageTitle = "Ethnic Catalogue",
}: CatalogueClientProps) {
  const [search, setSearch] = useState(initialSearch);
  const [collection, setCollection] = useState(initialCollection ?? "");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [savedIds, setSavedIds] = useState<string[]>(wishlistIds);

  const [filters, setFilters] = useState<FilterState>({
    brands: initialBrand ? [initialBrand] : [],
    sizes: initialSize ? [initialSize] : [],
    priceRanges: initialPrice ? [initialPrice] : [],
    sort: "newest",
  });

  const filteredProducts = useMemo(() => {
    let list = initialProducts.filter((p) => p.status === "available");

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand?.name.toLowerCase().includes(q) ||
          p.fabric?.toLowerCase().includes(q) ||
          p.colour?.toLowerCase().includes(q)
      );
    }

    if (collection) {
      list = list.filter(
        (p) => p.collection?.toLowerCase() === collection.toLowerCase()
      );
    }

    if (filters.brands.length > 0) {
      list = list.filter(
        (p) => p.brand && filters.brands.includes(p.brand.slug)
      );
    }

    if (filters.sizes.length > 0) {
      list = list.filter((p) =>
        p.sizes?.some(
          (s) => s.is_available && filters.sizes.includes(s.size)
        )
      );
    }

    if (filters.priceRanges.length > 0) {
      list = list.filter((p) =>
        filters.priceRanges.some((rangeId) =>
          matchesPriceRange(p.selling_price, rangeId)
        )
      );
    }

    if (filters.sort === "price-asc") {
      list = [...list].sort((a, b) => a.selling_price - b.selling_price);
    } else if (filters.sort === "price-desc") {
      list = [...list].sort((a, b) => b.selling_price - a.selling_price);
    }

    return list;
  }, [initialProducts, search, collection, filters]);

  const paginated = filteredProducts.slice(0, visibleCount);
  const hasMore = visibleCount < filteredProducts.length;

  function handleResetAll() {
    setSearch("");
    setCollection("");
    setFilters({ brands: [], sizes: [], priceRanges: [], sort: "newest" });
    setVisibleCount(PAGE_SIZE);
  }

  function handleWishlistToggle(productId: string, saved: boolean) {
    setSavedIds((prev) =>
      saved
        ? Array.from(new Set([...prev, productId]))
        : prev.filter((id) => id !== productId)
    );
  }

  return (
    <div className="px-gutter-lg pt-gutter-lg pb-gutter-xl flex flex-col gap-gutter-lg">
      {/* Page Title & Search */}
      <section className="flex flex-col gap-gutter-md">
        <div className="flex items-baseline justify-between">
          <div>
            {collection && (
              <div className="flex items-center gap-gutter-xs mb-1">
                <span className="font-label text-label-sm uppercase text-light-primary">
                  Collection: {collection}
                </span>
                <button
                  type="button"
                  onClick={() => setCollection("")}
                  aria-label="Clear collection filter"
                  className="text-light-on-surface-variant hover:text-light-primary"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
            <h1 className="font-headline text-headline-lg-mobile text-light-on-surface">
              {pageTitle}
            </h1>
          </div>
          <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
            {filteredProducts.length} style{filteredProducts.length === 1 ? "" : "s"}
          </span>
        </div>

        {/* Search Input */}
        <label className="flex flex-col gap-gutter-xs">
          <span className="sr-only">Search Catalogue</span>
          <div className="relative flex items-center">
            <Search
              className="w-5 h-5 text-light-on-surface-variant absolute left-3 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder="Search kurtis, brands, fabrics..."
              className="w-full min-h-[44px] pl-10 pr-gutter-md py-gutter-sm rounded-sm bg-light-surface-container-low border border-light-outline-variant text-body-md text-light-on-surface placeholder:text-light-outline focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </div>
        </label>

        {/* Filter & Sort Bar + Bottom Sheet */}
        <ProductFilters
          brands={brands}
          filters={filters}
          onChange={(next) => {
            setFilters(next);
            setVisibleCount(PAGE_SIZE);
          }}
          totalMatching={filteredProducts.length}
          sheetOpen={sheetOpen}
          onOpenSheet={() => setSheetOpen(true)}
          onCloseSheet={() => setSheetOpen(false)}
        />
      </section>

      {/* Product Grid or Empty State */}
      {paginated.length > 0 ? (
        <>
          <ProductGrid
            products={paginated}
            wishlistIds={savedIds}
            onWishlistToggle={handleWishlistToggle}
          />
          {hasMore && (
            <div className="flex justify-center pt-gutter-md">
              <Button
                variant="outline"
                onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
              >
                Load More Styles ({filteredProducts.length - visibleCount} remaining)
              </Button>
            </div>
          )}
        </>
      ) : (
        <EmptyState
          title="No matching styles found"
          description="Try clearing some filters or searching for a different brand, fabric, or size."
          action={
            <Button variant="primary" onClick={handleResetAll}>
              Clear All Filters
            </Button>
          }
        />
      )}
    </div>
  );
}
