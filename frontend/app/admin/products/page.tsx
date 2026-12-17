"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Search,
  Plus,
  Edit,
  Trash2,
  EyeOff,
  RotateCcw,
  CheckCircle2,
} from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { ProductStatusBadge } from "@/components/admin/ProductStatusBadge";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/common/States";
import { useToast } from "@/components/common/ToastProvider";
import { formatINR } from "@/lib/constants";
import {
  deleteProductPermanently,
  getOwnerProducts,
  updateProductStatus,
} from "@/lib/services/products";
import type { Product, ProductStatus } from "@/types/database";

const STATUS_TABS: { value: ProductStatus | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "available", label: "Available" },
  { value: "sold", label: "Sold" },
  { value: "hidden", label: "Hidden" },
  { value: "draft", label: "Draft" },
];

const VALID_STATUS_FILTERS = new Set<ProductStatus | "all">([
  "all",
  "available",
  "sold",
  "hidden",
  "draft",
]);

function parseStatusParam(raw: string | null): ProductStatus | "all" {
  if (raw && VALID_STATUS_FILTERS.has(raw as ProductStatus | "all")) {
    return raw as ProductStatus | "all";
  }
  return "all";
}

function AdminProductsContent() {
  const searchParams = useSearchParams();
  const initialStatus = parseStatusParam(searchParams.get("status"));

  const [products, setProducts] = useState<Product[]>([]);
  const [statusFilter, setStatusFilter] = useState<ProductStatus | "all">(
    initialStatus
  );

  useEffect(() => {
    setStatusFilter(parseStatusParam(searchParams.get("status")));
  }, [searchParams]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  const { showToast } = useToast();

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await getOwnerProducts({
        status: statusFilter,
        search: search.trim() || undefined,
      });
      setProducts(list);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load products."
      );
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  async function handleStatusChange(product: Product, nextStatus: ProductStatus) {
    try {
      await updateProductStatus(product.id, nextStatus);
      const label =
        nextStatus === "sold"
          ? "marked as sold"
          : nextStatus === "hidden"
            ? "hidden from catalogue"
            : "restored to available";
      showToast(`${product.name} ${label}.`, "success");
      await loadProducts();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Could not update status.",
        "error"
      );
    }
  }

  async function handleDeleteConfirm() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteProductPermanently(deleteTarget.id);
      showToast(`${deleteTarget.name} permanently deleted.`, "success");
      setDeleteTarget(null);
      await loadProducts();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Could not delete product.",
        "error"
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <AdminShell>
      <div className="flex flex-col gap-gutter-lg">
        <div className="flex items-center justify-between gap-gutter-md">
          <div>
            <span className="font-label text-label-sm uppercase text-light-on-surface-variant">
              Inventory
            </span>
            <h1 className="font-headline text-headline-lg-mobile text-light-on-surface">
              Products
            </h1>
          </div>
          <Link
            href="/admin/products/new"
            className="inline-flex items-center gap-gutter-xs min-h-[44px] px-gutter-lg rounded-sm bg-light-primary text-light-on-primary font-label text-label-md uppercase tracking-wider shrink-0"
          >
            <Plus className="w-4 h-4" />
            Add Product
          </Link>
        </div>

        {/* Search */}
        <div className="relative flex items-center">
          <Search className="w-5 h-5 text-light-on-surface-variant absolute left-3 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by product name or brand..."
            className="w-full min-h-[44px] pl-10 pr-gutter-md rounded-sm bg-light-surface-container-low border border-light-outline-variant text-body-md focus:outline-none focus:border-light-primary"
          />
        </div>

        {/* Status Tabs */}
        <div className="flex items-center gap-gutter-xs overflow-x-auto no-scrollbar pb-1">
          {STATUS_TABS.map((tab) => {
            const active = statusFilter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => setStatusFilter(tab.value)}
                className={`min-h-9 px-gutter-md rounded-full font-label text-label-md uppercase shrink-0 border transition-colors ${
                  active
                    ? "bg-light-primary text-light-on-primary border-light-primary"
                    : "bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {loading ? (
          <LoadingState message="Loading products..." />
        ) : error ? (
          <ErrorState message={error} onRetry={loadProducts} />
        ) : products.length === 0 ? (
          <EmptyState
            title="No products found"
            description="Add a new product or adjust your status filter."
            action={
              <Link
                href="/admin/products/new"
                className="inline-flex items-center justify-center min-h-[44px] px-gutter-xl rounded-sm bg-light-primary text-light-on-primary font-label text-label-md uppercase"
              >
                Add First Product
              </Link>
            }
          />
        ) : (
          <div className="flex flex-col gap-gutter-sm">
            {products.map((product) => {
              const thumb =
                product.images?.find((i) => i.is_cover)?.image_url ??
                product.images?.[0]?.image_url;

              return (
                <article
                  key={product.id}
                  className="p-gutter-md rounded-sm bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-gutter-sm"
                >
                  <div className="flex items-center gap-gutter-md">
                    {thumb ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={thumb}
                        alt={product.name}
                        className="w-16 h-20 object-cover rounded-sm shrink-0 bg-light-surface-container"
                      />
                    ) : (
                      <div className="w-16 h-20 rounded-sm bg-light-surface-container shrink-0" />
                    )}

                    <div className="flex-1 min-w-0 flex flex-col gap-0.5">
                      <span className="font-label text-label-sm uppercase text-light-primary">
                        {product.brand?.name ?? "Boutique"}
                      </span>
                      <h2 className="font-body text-title-md text-light-on-surface truncate">
                        {product.name}
                      </h2>
                      <div className="flex items-center gap-gutter-sm flex-wrap">
                        <span className="font-body text-body-sm font-medium tabular-nums">
                          {formatINR(product.selling_price)}
                        </span>
                        <ProductStatusBadge status={product.status} />
                      </div>
                    </div>
                  </div>

                  {/* Quick Mobile-Friendly Actions */}
                  <div className="flex flex-wrap items-center gap-gutter-xs pt-gutter-xs border-t border-light-outline-variant/40">
                    <Link
                      href={`/admin/products/${product.id}/edit`}
                      className="min-h-9 px-gutter-md rounded-sm border border-light-outline-variant inline-flex items-center gap-1 font-label text-label-sm uppercase text-light-on-surface hover:bg-light-surface-container-low"
                    >
                      <Edit className="w-3.5 h-3.5" />
                      Edit
                    </Link>

                    {product.status === "available" ? (
                      <>
                        <button
                          type="button"
                          onClick={() => handleStatusChange(product, "sold")}
                          className="min-h-9 px-gutter-md rounded-sm border border-light-outline-variant inline-flex items-center gap-1 font-label text-label-sm uppercase text-light-on-surface hover:bg-light-surface-container-low"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Mark Sold
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStatusChange(product, "hidden")}
                          className="min-h-9 px-gutter-md rounded-sm border border-light-outline-variant inline-flex items-center gap-1 font-label text-label-sm uppercase text-light-on-surface hover:bg-light-surface-container-low"
                        >
                          <EyeOff className="w-3.5 h-3.5" />
                          Hide
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleStatusChange(product, "available")}
                        className="min-h-9 px-gutter-md rounded-sm border border-light-tertiary/40 bg-light-tertiary-container text-light-on-tertiary-container inline-flex items-center gap-1 font-label text-label-sm uppercase"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Restore
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setDeleteTarget(product)}
                      className="ml-auto min-h-9 px-gutter-sm rounded-sm inline-flex items-center gap-1 font-label text-label-sm uppercase text-light-error hover:bg-light-error-container/40"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
        loading={deleting}
        destructive
        title="Delete Product Permanently?"
        description={`This will permanently remove "${deleteTarget?.name}" and its uploaded photographs. This action cannot be undone.`}
        confirmLabel="Delete Permanently"
      />
    </AdminShell>
  );
}

export default function AdminProductsPage() {
  return (
    <Suspense
      fallback={
        <AdminShell>
          <LoadingState message="Loading products..." />
        </AdminShell>
      }
    >
      <AdminProductsContent />
    </Suspense>
  );
}
