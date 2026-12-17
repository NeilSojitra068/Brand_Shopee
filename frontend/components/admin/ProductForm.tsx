"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { STANDARD_SIZES } from "@/lib/constants";
import { createProduct, updateProduct } from "@/lib/services/products";
import { createBrand } from "@/lib/services/brands";
import { adminFetch } from "@/lib/api-client";
import { useToast } from "@/components/common/ToastProvider";
import { Button } from "@/components/common/Button";
import { Input } from "@/components/common/Input";
import { Select } from "@/components/common/Select";
import {
  MultiImageUploader,
  type ManagedImage,
} from "./MultiImageUploader";
import type {
  Brand,
  Product,
  ProductSizeCode,
  ProductStatus,
} from "@/types/database";

interface SizeRowState {
  code: ProductSizeCode;
  selected: boolean;
  bustInches: string;
  isAvailable: boolean;
}

interface ProductFormProps {
  brands: Brand[];
  existingProduct?: Product;
}

export function ProductForm({ brands, existingProduct }: ProductFormProps) {
  const isEditing = Boolean(existingProduct);
  const router = useRouter();
  const { showToast } = useToast();

  const [name, setName] = useState(existingProduct?.name ?? "");
  const [brandId, setBrandId] = useState(
    existingProduct?.brand_id ?? brands[0]?.id ?? "__new__"
  );
  const [customBrandName, setCustomBrandName] = useState("");
  const [sellingPrice, setSellingPrice] = useState(
    existingProduct ? String(existingProduct.selling_price) : ""
  );
  const [originalPrice, setOriginalPrice] = useState(
    existingProduct?.original_price ? String(existingProduct.original_price) : ""
  );
  const [fabric, setFabric] = useState(existingProduct?.fabric ?? "");
  const [colour, setColour] = useState(existingProduct?.colour ?? "");
  const [style, setStyle] = useState(existingProduct?.style ?? "");
  const [collection, setCollection] = useState(existingProduct?.collection ?? "");
  const [description, setDescription] = useState(
    existingProduct?.description ?? ""
  );
  const [isFeatured, setIsFeatured] = useState(
    existingProduct?.is_featured ?? false
  );
  const [status, setStatus] = useState<ProductStatus>(
    existingProduct?.status ?? "available"
  );

  const [images, setImages] = useState<ManagedImage[]>(() =>
    (existingProduct?.images ?? []).map((img, idx) => ({
      localId: img.id || `existing-${idx}`,
      image_url: img.image_url,
      storage_path: img.storage_path,
      is_cover: img.is_cover,
      status: "uploaded",
      progress: 100,
      isPersisted: true,
    }))
  );

  const [sizeRows, setSizeRows] = useState<SizeRowState[]>(() =>
    STANDARD_SIZES.map((std) => {
      const found = existingProduct?.sizes?.find((s) => s.size === std.code);
      return {
        code: std.code,
        selected: Boolean(found),
        bustInches: found ? String(found.bust_inches) : String(std.defaultBust),
        isAvailable: found ? found.is_available : true,
      };
    })
  );

  const [submitting, setSubmitting] = useState(false);
  const [dirty, setDirty] = useState(false);
  const savedRef = useRef(false);
  const latestImagesRef = useRef<ManagedImage[]>(images);

  useEffect(() => {
    latestImagesRef.current = images;
  }, [images]);

  // Clean up newly uploaded, unpersisted images if the owner navigates away without saving
  useEffect(() => {
    return () => {
      if (savedRef.current) return;
      const unpersistedPaths = latestImagesRef.current
        .filter(
          (img) =>
            !img.isPersisted &&
            img.status === "uploaded" &&
            Boolean(img.storage_path)
        )
        .map((img) => img.storage_path as string);

      if (unpersistedPaths.length > 0) {
        adminFetch("/api/admin/storage", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ paths: unpersistedPaths }),
          keepalive: true,
        }).catch(() => {});
      }
    };
  }, []);

  useEffect(() => {
    if (!dirty) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [dirty]);

  function updateSizeRow(
    code: ProductSizeCode,
    patch: Partial<SizeRowState>
  ) {
    setDirty(true);
    setSizeRows((prev) =>
      prev.map((r) => (r.code === code ? { ...r, ...patch } : r))
    );
  }

  async function handleSave(targetStatus: ProductStatus) {
    if (submitting) return;

    if (!name.trim()) {
      showToast("Please enter a product name.", "error");
      return;
    }
    if (brandId === "__new__") {
      if (!customBrandName.trim()) {
        showToast("Please enter a brand name.", "error");
        return;
      }
    } else if (!brandId) {
      showToast("Please select a brand.", "error");
      return;
    }

    const sellingNum = Number(sellingPrice);
    if (!sellingPrice || isNaN(sellingNum) || sellingNum <= 0) {
      showToast("Please enter a valid selling price.", "error");
      return;
    }

    const originalNum = originalPrice ? Number(originalPrice) : null;
    if (
      originalNum !== null &&
      (isNaN(originalNum) || originalNum < sellingNum)
    ) {
      showToast(
        "Original price must be greater than or equal to selling price.",
        "error"
      );
      return;
    }

    if (images.some((i) => i.status === "uploading")) {
      showToast("Please wait for all photos to finish uploading.", "info");
      return;
    }

    if (images.some((i) => i.status === "error")) {
      showToast("Remove or retry failed photo uploads before saving.", "error");
      return;
    }

    const selectedSizes = sizeRows.filter((s) => s.selected);
    for (const s of selectedSizes) {
      const bust = Number(s.bustInches);
      if (isNaN(bust) || bust < 24 || bust > 60) {
        showToast(
          `Enter a valid bust measurement (24"–60") for size ${s.code}.`,
          "error"
        );
        return;
      }
    }

    setSubmitting(true);
    try {
      let resolvedBrandId = brandId;
      if (brandId === "__new__") {
        const trimmedBrand = customBrandName.trim();
        const existingMatch = brands.find(
          (b) => b.name.toLowerCase() === trimmedBrand.toLowerCase()
        );
        if (existingMatch) {
          resolvedBrandId = existingMatch.id;
        } else {
          const createdBrand = await createBrand({
            name: trimmedBrand,
            tagline: null,
            description: null,
            logo_url: null,
            is_featured: true,
            is_active: true,
            display_order: 0,
          });
          resolvedBrandId = createdBrand.id;
        }
      }

      const payload = {
        name: name.trim(),
        brand_id: resolvedBrandId,
        selling_price: sellingNum,
        original_price: originalNum,
        description: description.trim() || null,
        fabric: fabric.trim() || null,
        colour: colour.trim() || null,
        style: style.trim() || null,
        collection: collection.trim() || null,
        status: targetStatus,
        is_featured: isFeatured,
        images: images.map((img, idx) => ({
          image_url: img.image_url,
          storage_path: img.storage_path,
          is_cover: img.is_cover,
          sort_order: idx,
        })),
        sizes: selectedSizes.map((s) => ({
          size: s.code,
          bust_inches: Number(s.bustInches),
          is_available: s.isAvailable,
        })),
      };

      if (isEditing && existingProduct) {
        await updateProduct(existingProduct.id, payload);
        showToast("Product successfully updated.", "success");
      } else {
        await createProduct(payload);
        showToast("Product successfully saved.", "success");
      }

      savedRef.current = true;
      setDirty(false);
      router.push("/admin/products");
      router.refresh();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Could not save product.",
        "error"
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-gutter-xl pb-24">
      {/* Task Flow Header */}
      <div className="flex items-center justify-between border-b border-light-outline-variant/60 pb-gutter-md">
        <Link
          href="/admin/products"
          aria-label="Back to products"
          className="inline-flex items-center gap-gutter-xs min-h-[44px] text-light-on-surface hover:text-light-primary font-label text-label-md uppercase"
        >
          <ArrowLeft className="w-5 h-5" />
          Back
        </Link>
        <h1 className="font-label text-label-lg uppercase tracking-wider text-light-on-surface">
          {isEditing ? "Edit Product" : "Add Product"}
        </h1>
        <button
          type="button"
          disabled={submitting}
          onClick={() => handleSave("draft")}
          className="font-label text-label-md uppercase text-light-primary px-gutter-sm py-gutter-xs hover:underline disabled:opacity-50"
        >
          Save Draft
        </button>
      </div>

      {/* Multi-Image Uploader */}
      <MultiImageUploader
        images={images}
        onChange={(updater) => {
          setDirty(true);
          setImages(updater);
        }}
      />

      {/* Product Details Form */}
      <section className="flex flex-col gap-gutter-md">
        <h2 className="font-headline text-headline-md text-light-on-surface">
          Product Details
        </h2>

        <Input
          label="Product Name"
          required
          placeholder="e.g. Ivory Chanderi Zari Straight Kurti"
          value={name}
          onChange={(e) => {
            setDirty(true);
            setName(e.target.value);
          }}
        />

        {brands.length > 0 && (
          <Select
            label="Brand"
            value={brandId}
            onChange={(e) => {
              setDirty(true);
              setBrandId(e.target.value);
            }}
          >
            {brands.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
            <option value="__new__">+ Write a new brand...</option>
          </Select>
        )}

        {brandId === "__new__" && (
          <Input
            label={brands.length === 0 ? "Brand" : "New Brand Name"}
            required
            placeholder="e.g. W, Biba, Wishful, Jaipore"
            value={customBrandName}
            onChange={(e) => {
              setDirty(true);
              setCustomBrandName(e.target.value);
            }}
          />
        )}

        <div className="grid grid-cols-2 gap-gutter-md">
          <Input
            label="Selling Price (₹)"
            type="number"
            inputMode="numeric"
            required
            placeholder="2499"
            className="tabular-nums"
            value={sellingPrice}
            onChange={(e) => {
              setDirty(true);
              setSellingPrice(e.target.value);
            }}
          />
          <Input
            label="Original Price (₹)"
            type="number"
            inputMode="numeric"
            placeholder="3299 (optional)"
            className="tabular-nums"
            value={originalPrice}
            onChange={(e) => {
              setDirty(true);
              setOriginalPrice(e.target.value);
            }}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
          <Input
            label="Fabric"
            placeholder="Chanderi Silk"
            value={fabric}
            onChange={(e) => {
              setDirty(true);
              setFabric(e.target.value);
            }}
          />
          <Input
            label="Colour"
            placeholder="Ivory"
            value={colour}
            onChange={(e) => {
              setDirty(true);
              setColour(e.target.value);
            }}
          />
          <Input
            label="Style"
            placeholder="Straight Cut"
            value={style}
            onChange={(e) => {
              setDirty(true);
              setStyle(e.target.value);
            }}
          />
        </div>

        <Input
          label="Collection (Optional)"
          placeholder="e.g. Festive Chanderi & Silk, Workwear Cotton"
          value={collection}
          onChange={(e) => {
            setDirty(true);
            setCollection(e.target.value);
          }}
        />

        <div className="flex flex-col gap-gutter-xs">
          <label
            htmlFor="product-description"
            className="font-label text-label-md text-light-on-surface"
          >
            Description
          </label>
          <textarea
            id="product-description"
            rows={3}
            value={description}
            onChange={(e) => {
              setDirty(true);
              setDescription(e.target.value);
            }}
            placeholder="Describe the weave, embroidery, and fit..."
            className="w-full px-gutter-md py-gutter-sm rounded-sm bg-light-surface-container-lowest border border-light-outline-variant text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
          />
        </div>
      </section>

      {/* Sizes & Bust Measurements */}
      <section className="flex flex-col gap-gutter-sm">
        <div>
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Sizes &amp; Bust Availability
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Select offered sizes, enter bust in inches, and toggle store availability per size.
          </p>
        </div>

        <div className="flex flex-col gap-gutter-xs">
          {sizeRows.map((row) => (
            <div
              key={row.code}
              className="p-gutter-md rounded-sm bg-light-surface-container-low border border-light-outline-variant/60 flex flex-wrap items-center justify-between gap-gutter-sm min-h-[52px]"
            >
              <label className="flex items-center gap-gutter-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={row.selected}
                  onChange={(e) =>
                    updateSizeRow(row.code, { selected: e.target.checked })
                  }
                  className="w-5 h-5 rounded-sm text-light-primary border-light-outline focus:ring-light-primary"
                />
                <span className="font-mono text-mono-md font-medium text-light-on-surface w-12">
                  {row.code}
                </span>
              </label>

              {row.selected && (
                <div className="flex items-center gap-gutter-md">
                  <div className="flex items-center gap-1.5">
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                      Bust:
                    </span>
                    <input
                      type="number"
                      step="0.5"
                      inputMode="decimal"
                      aria-label={`Bust inches for size ${row.code}`}
                      value={row.bustInches}
                      onChange={(e) =>
                        updateSizeRow(row.code, { bustInches: e.target.value })
                      }
                      className="w-16 min-h-[36px] px-2 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant font-mono text-mono-md text-center tabular-nums"
                    />
                    <span className="font-mono text-mono-md text-light-on-surface-variant">
                      &quot;
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      updateSizeRow(row.code, { isAvailable: !row.isAvailable })
                    }
                    className={`min-h-[36px] px-gutter-sm rounded-sm font-label text-label-sm uppercase border ${
                      row.isAvailable
                        ? "bg-light-tertiary-container text-light-on-tertiary-container border-light-tertiary/30"
                        : "bg-light-surface-container-high text-light-on-surface-variant border-light-outline-variant"
                    }`}
                  >
                    {row.isAvailable ? "In Stock" : "Out"}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Featured & Visibility */}
      <section className="p-gutter-lg rounded-sm bg-light-surface-container-low border border-light-outline-variant/60 flex flex-col gap-gutter-md">
        <label className="flex items-center justify-between min-h-[36px] cursor-pointer">
          <span className="font-body text-body-md font-medium">
            Feature on Homepage
          </span>
          <input
            type="checkbox"
            checked={isFeatured}
            onChange={(e) => {
              setDirty(true);
              setIsFeatured(e.target.checked);
            }}
            className="w-5 h-5 rounded-sm text-light-primary border-light-outline focus:ring-light-primary"
          />
        </label>

        <Select
          label="Catalogue Status"
          value={status}
          onChange={(e) => {
            setDirty(true);
            setStatus(e.target.value as ProductStatus);
          }}
        >
          <option value="available">Available (Visible to Customers)</option>
          <option value="draft">Draft (Not Published)</option>
          <option value="hidden">Hidden (Removed from Public)</option>
          <option value="sold">Sold (Retained in Studio)</option>
        </Select>
      </section>

      {/* Sticky Bottom Save Bar */}
      <div className="fixed bottom-16 md:bottom-0 inset-x-0 md:left-64 z-30 bg-light-surface border-t border-light-outline-variant px-gutter-lg py-gutter-sm">
        <div className="max-w-2xl mx-auto">
          <Button
            fullWidth
            size="lg"
            loading={submitting}
            onClick={() => handleSave(status)}
          >
            {isEditing ? "Save Changes" : "Publish to Catalogue"}
          </Button>
        </div>
      </div>
    </div>
  );
}
