"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Package,
  CheckCircle2,
  EyeOff,
  Megaphone,
  Camera,
  Tag,
  Store,
  Edit,
} from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { DashboardStatCard } from "@/components/admin/DashboardStatCard";
import { ProductStatusBadge } from "@/components/admin/ProductStatusBadge";
import { ErrorState, LoadingState } from "@/components/common/States";
import { formatINR } from "@/lib/constants";
import { getDashboardStats, getOwnerProducts } from "@/lib/services/products";
import type { DashboardStats, Product } from "@/types/database";

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentProducts, setRecentProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [s, prods] = await Promise.all([
        getDashboardStats(),
        getOwnerProducts(),
      ]);
      setStats(s);
      setRecentProducts(prods.slice(0, 5));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  return (
    <AdminShell>
      <div className="flex flex-col gap-gutter-xl">
        {/* Welcome & Primary Action */}
        <section className="flex items-center justify-between gap-gutter-md">
          <div>
            <span className="font-label text-label-sm uppercase text-light-on-surface-variant">
              Boutique Studio
            </span>
            <h1 className="font-headline text-headline-lg-mobile text-light-on-surface">
              Overview
            </h1>
          </div>
          <Link
            href="/admin/products/new"
            className="inline-flex items-center justify-center gap-gutter-xs min-h-[44px] px-gutter-lg py-gutter-sm rounded-sm bg-light-primary text-light-on-primary font-label text-label-md uppercase tracking-wider shrink-0 hover:bg-light-primary-container"
          >
            <Camera className="w-[18px] h-[18px]" />
            Add Product
          </Link>
        </section>

        {loading ? (
          <LoadingState message="Loading studio metrics..." />
        ) : error ? (
          <ErrorState message={error} onRetry={loadDashboard} />
        ) : (
          <>
            {/* KPI Metric Cards */}
            <section
              aria-label="Catalogue Metrics"
              className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md"
            >
              <DashboardStatCard
                label="Total Products"
                value={stats?.totalProducts ?? 0}
                subtitle={`Across ${stats?.totalBrands ?? 0} brands`}
                icon={<Package className="w-[18px] h-[18px] text-light-primary" />}
                href="/admin/products"
              />
              <DashboardStatCard
                label="Available"
                value={stats?.availableProducts ?? 0}
                subtitle="Visible to shoppers"
                icon={<CheckCircle2 className="w-[18px] h-[18px] text-success" />}
                href="/admin/products?status=available"
              />
              <DashboardStatCard
                label="Sold / Hidden"
                value={(stats?.soldProducts ?? 0) + (stats?.hiddenProducts ?? 0)}
                subtitle={`${stats?.soldProducts ?? 0} sold · ${stats?.hiddenProducts ?? 0} hidden`}
                icon={
                  <EyeOff className="w-[18px] h-[18px] text-light-on-surface-variant" />
                }
                href="/admin/products?status=sold"
              />
              <DashboardStatCard
                label="Promotions"
                value={stats?.activePromotions ?? 0}
                subtitle="Active offers"
                icon={
                  <Megaphone className="w-[18px] h-[18px] text-light-tertiary" />
                }
                href="/admin/promotions"
              />
            </section>

            {/* Quick Studio Shortcuts */}
            <section className="grid grid-cols-3 gap-gutter-sm">
              <Link
                href="/admin/brands"
                className="p-gutter-md rounded-sm bg-light-surface-container-low border border-light-outline-variant/60 flex flex-col items-center text-center gap-gutter-xs hover:bg-light-surface-container"
              >
                <Tag className="w-5 h-5 text-light-primary" />
                <span className="font-label text-label-sm uppercase">
                  Brands ({stats?.totalBrands ?? 0})
                </span>
              </Link>
              <Link
                href="/admin/promotions"
                className="p-gutter-md rounded-sm bg-light-surface-container-low border border-light-outline-variant/60 flex flex-col items-center text-center gap-gutter-xs hover:bg-light-surface-container"
              >
                <Megaphone className="w-5 h-5 text-light-primary" />
                <span className="font-label text-label-sm uppercase">
                  Offers
                </span>
              </Link>
              <Link
                href="/admin/settings"
                className="p-gutter-md rounded-sm bg-light-surface-container-low border border-light-outline-variant/60 flex flex-col items-center text-center gap-gutter-xs hover:bg-light-surface-container"
              >
                <Store className="w-5 h-5 text-light-primary" />
                <span className="font-label text-label-sm uppercase">
                  Store Info
                </span>
              </Link>
            </section>

            {/* Recently Added Products */}
            <section className="flex flex-col gap-gutter-md">
              <div className="flex items-baseline justify-between">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Recently Added
                </h2>
                <Link
                  href="/admin/products"
                  className="font-label text-label-md uppercase border-b border-light-on-surface text-light-on-surface"
                >
                  Manage All
                </Link>
              </div>

              <div className="flex flex-col gap-gutter-sm">
                {recentProducts.map((product) => {
                  const thumb =
                    product.images?.find((i) => i.is_cover)?.image_url ??
                    product.images?.[0]?.image_url;
                  return (
                    <article
                      key={product.id}
                      className="p-gutter-md rounded-sm bg-light-surface-container-lowest border border-light-outline-variant flex items-center gap-gutter-md"
                    >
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
                        <h3 className="font-body text-title-md text-light-on-surface truncate">
                          {product.name}
                        </h3>
                        <div className="flex items-center gap-gutter-sm">
                          <span className="font-body text-body-sm font-medium tabular-nums">
                            {formatINR(product.selling_price)}
                          </span>
                          <ProductStatusBadge status={product.status} />
                        </div>
                      </div>
                      <Link
                        href={`/admin/products/${product.id}/edit`}
                        aria-label={`Edit ${product.name}`}
                        className="w-11 h-11 inline-flex items-center justify-center text-light-on-surface-variant hover:text-light-primary shrink-0"
                      >
                        <Edit className="w-5 h-5" />
                      </Link>
                    </article>
                  );
                })}
              </div>
            </section>
          </>
        )}
      </div>
    </AdminShell>
  );
}
