"use client";

import React, { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { ProductForm } from "@/components/admin/ProductForm";
import { ErrorState, LoadingState } from "@/components/common/States";
import { getBrands } from "@/lib/services/brands";
import type { Brand } from "@/types/database";

export default function NewProductPage() {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getBrands()
      .then(setBrands)
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Could not load brands.")
      )
      .finally(() => setLoading(false));
  }, []);

  return (
    <AdminShell>
      {loading ? (
        <LoadingState message="Preparing product form..." />
      ) : error ? (
        <ErrorState message={error} />
      ) : (
        <ProductForm brands={brands} />
      )}
    </AdminShell>
  );
}
