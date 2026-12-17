"use client";

import React from "react";
import { SlidersHorizontal, ArrowUpDown, X } from "lucide-react";
import { PRICE_RANGES, STANDARD_SIZES } from "@/lib/constants";
import { Modal } from "@/components/common/Modal";
import { Button } from "@/components/common/Button";
import type { Brand, ProductSizeCode } from "@/types/database";

export interface FilterState {
  brands: string[]; // brand slugs
  sizes: ProductSizeCode[];
  priceRanges: string[];
  sort: "newest" | "price-asc" | "price-desc";
}

interface ProductFiltersProps {
  brands: Brand[];
  filters: FilterState;
  onChange: (next: FilterState) => void;
  totalMatching: number;
  sheetOpen: boolean;
  onOpenSheet: () => void;
  onCloseSheet: () => void;
}

export function ProductFilters({
  brands,
  filters,
  onChange,
  totalMatching,
  sheetOpen,
  onOpenSheet,
  onCloseSheet,
}: ProductFiltersProps) {
  const activeCount =
    filters.brands.length + filters.sizes.length + filters.priceRanges.length;

  function toggleBrand(slug: string) {
    const next = filters.brands.includes(slug)
      ? filters.brands.filter((b) => b !== slug)
      : [...filters.brands, slug];
    onChange({ ...filters, brands: next });
  }

  function toggleSize(size: ProductSizeCode) {
    const next = filters.sizes.includes(size)
      ? filters.sizes.filter((s) => s !== size)
      : [...filters.sizes, size];
    onChange({ ...filters, sizes: next });
  }

  function togglePrice(id: string) {
    const next = filters.priceRanges.includes(id)
      ? filters.priceRanges.filter((p) => p !== id)
      : [...filters.priceRanges, id];
    onChange({ ...filters, priceRanges: next });
  }

  function clearAll() {
    onChange({
      brands: [],
      sizes: [],
      priceRanges: [],
      sort: filters.sort,
    });
  }

  function cycleSort() {
    const order: FilterState["sort"][] = ["newest", "price-asc", "price-desc"];
    const nextIdx = (order.indexOf(filters.sort) + 1) % order.length;
    onChange({ ...filters, sort: order[nextIdx] });
  }

  const sortLabel =
    filters.sort === "price-asc"
      ? "Price: Low–High"
      : filters.sort === "price-desc"
        ? "Price: High–Low"
        : "Newest";

  return (
    <>
      {/* Filter & Sort Bar */}
      <div className="flex items-center gap-gutter-sm overflow-x-auto pb-1 no-scrollbar">
        <button
          type="button"
          onClick={onOpenSheet}
          className="inline-flex items-center gap-gutter-xs min-h-10 px-gutter-lg py-gutter-xs rounded-full border border-light-on-surface bg-light-surface-container-lowest text-light-on-surface shrink-0 hover:bg-light-surface-container-low"
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span className="font-label text-label-md">
            Filters{activeCount > 0 ? ` (${activeCount})` : ""}
          </span>
        </button>

        <button
          type="button"
          onClick={cycleSort}
          className="inline-flex items-center gap-gutter-xs min-h-10 px-gutter-lg py-gutter-xs rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface shrink-0 hover:bg-light-surface-container-low"
        >
          <ArrowUpDown className="w-4 h-4" />
          <span className="font-label text-label-md">{sortLabel}</span>
        </button>

        {/* Active Brand Chips */}
        {filters.brands.map((slug) => {
          const brandName = brands.find((b) => b.slug === slug)?.name ?? slug;
          return (
            <span
              key={`brand-${slug}`}
              className="inline-flex items-center gap-gutter-xs min-h-10 pl-gutter-md pr-gutter-sm py-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container shrink-0"
            >
              <span className="font-label text-label-md">{brandName}</span>
              <button
                type="button"
                onClick={() => toggleBrand(slug)}
                aria-label={`Remove ${brandName} filter`}
                className="inline-flex items-center justify-center w-5 h-5 rounded-full hover:bg-light-on-secondary-container/10"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          );
        })}

        {/* Active Size Chips */}
        {filters.sizes.map((size) => (
          <span
            key={`size-${size}`}
            className="inline-flex items-center gap-gutter-xs min-h-10 pl-gutter-md pr-gutter-sm py-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container shrink-0"
          >
            <span className="font-label text-label-md">Size {size}</span>
            <button
              type="button"
              onClick={() => toggleSize(size)}
              aria-label={`Remove size ${size} filter`}
              className="inline-flex items-center justify-center w-5 h-5 rounded-full hover:bg-light-on-secondary-container/10"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </span>
        ))}

        {/* Active Price Chips */}
        {filters.priceRanges.map((id) => {
          const label = PRICE_RANGES.find((p) => p.id === id)?.label ?? id;
          return (
            <span
              key={`price-${id}`}
              className="inline-flex items-center gap-gutter-xs min-h-10 pl-gutter-md pr-gutter-sm py-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container shrink-0"
            >
              <span className="font-label text-label-md">{label}</span>
              <button
                type="button"
                onClick={() => togglePrice(id)}
                aria-label={`Remove ${label} filter`}
                className="inline-flex items-center justify-center w-5 h-5 rounded-full hover:bg-light-on-secondary-container/10"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          );
        })}

        {activeCount > 0 && (
          <button
            type="button"
            onClick={clearAll}
            className="font-label text-label-md uppercase text-light-primary px-gutter-sm shrink-0 hover:underline"
          >
            Clear All
          </button>
        )}
      </div>

      {/* Filter Bottom Sheet / Modal */}
      <Modal
        open={sheetOpen}
        onClose={onCloseSheet}
        title="Filter Catalogue"
        variant="bottom-sheet"
      >
        <div className="flex flex-col gap-gutter-lg">
          <div className="flex items-center justify-between -mt-2">
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Combine brand, size &amp; price filters
            </span>
            {activeCount > 0 && (
              <button
                type="button"
                onClick={clearAll}
                className="font-label text-label-md uppercase text-light-primary hover:underline"
              >
                Reset All
              </button>
            )}
          </div>

          {/* Brand Filter */}
          <div className="flex flex-col gap-gutter-sm">
            <span className="font-label text-label-md uppercase text-light-on-surface-variant">
              Brand
            </span>
            <div className="flex flex-wrap gap-gutter-sm">
              {brands.map((brand) => {
                const selected = filters.brands.includes(brand.slug);
                return (
                  <button
                    key={brand.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleBrand(brand.slug)}
                    className={`min-h-10 px-gutter-lg rounded-full border font-label text-label-md transition-colors duration-state-change ${
                      selected
                        ? "border-light-primary bg-light-primary text-light-on-primary"
                        : "border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface"
                    }`}
                  >
                    {brand.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Size & Bust Filter */}
          <div className="flex flex-col gap-gutter-sm">
            <span className="font-label text-label-md uppercase text-light-on-surface-variant">
              Size &amp; Bust (Inches)
            </span>
            <div className="flex flex-wrap gap-gutter-sm">
              {STANDARD_SIZES.map((s) => {
                const selected = filters.sizes.includes(s.code);
                return (
                  <button
                    key={s.code}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleSize(s.code)}
                    className={`min-h-10 px-gutter-lg rounded-full border font-mono text-mono-md transition-colors duration-state-change ${
                      selected
                        ? "border-light-primary bg-light-primary text-light-on-primary"
                        : "border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface"
                    }`}
                  >
                    {s.code} · {s.defaultBust}&quot;
                  </button>
                );
              })}
            </div>
          </div>

          {/* Price Filter */}
          <div className="flex flex-col gap-gutter-sm">
            <span className="font-label text-label-md uppercase text-light-on-surface-variant">
              Price Range
            </span>
            <div className="flex flex-wrap gap-gutter-sm">
              {PRICE_RANGES.map((range) => {
                const selected = filters.priceRanges.includes(range.id);
                return (
                  <button
                    key={range.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => togglePrice(range.id)}
                    className={`min-h-10 px-gutter-lg rounded-full border font-label text-label-md transition-colors duration-state-change ${
                      selected
                        ? "border-light-primary bg-light-primary text-light-on-primary"
                        : "border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface"
                    }`}
                  >
                    {range.label}
                  </button>
                );
              })}
            </div>
          </div>

          <Button fullWidth size="lg" onClick={onCloseSheet}>
            Show {totalMatching} Matching Style{totalMatching === 1 ? "" : "s"}
          </Button>
        </div>
      </Modal>
    </>
  );
}
