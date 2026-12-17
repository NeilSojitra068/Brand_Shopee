"use client";

import React, { use, useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { ProductForm } from "@/components/admin/ProductForm";
import { ErrorState, LoadingState } from "@/components/common/States";
import { getBrands } from "@/lib/services/brands";
import { getOwnerProductById } from "@/lib/services/products";
import type { Brand, Product } from "@/types/database";

export default function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([getBrands(), getOwnerProductById(id)])
      .then(([b, p]) => {
        setBrands(b);
        if (!p) {
          setError("Product not found.");
        } else {
          setProduct(p);
        }
      })
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Could not load product.")
      )
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <AdminShell>
      {loading ? (
        <LoadingState message="Loading product..." />
      ) : error || !product ? (
        <ErrorState message={error ?? "Product not found."} />
      ) : (
        <ProductForm brands={brands} existingProduct={product} />
      )}
    </AdminShell>
  );
}
