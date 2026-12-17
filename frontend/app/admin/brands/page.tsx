"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Plus, Edit, Trash2, Upload } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { Button } from "@/components/common/Button";
import { Input } from "@/components/common/Input";
import { Modal } from "@/components/common/Modal";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/common/States";
import { useToast } from "@/components/common/ToastProvider";
import {
  createBrand,
  deleteBrand,
  getBrands,
  updateBrand,
} from "@/lib/services/brands";
import { uploadImageToStorage } from "@/lib/services/storage";
import type { Brand } from "@/types/database";

export default function AdminBrandsPage() {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Brand | null>(null);
  const [name, setName] = useState("");
  const [tagline, setTagline] = useState("");
  const [description, setDescription] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [isFeatured, setIsFeatured] = useState(true);
  const [isActive, setIsActive] = useState(true);
  const [displayOrder, setDisplayOrder] = useState("0");
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Brand | null>(null);
  const [deleting, setDeleting] = useState(false);

  const { showToast } = useToast();

  const loadBrands = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await getBrands();
      setBrands(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load brands.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBrands();
  }, [loadBrands]);

  function openNew() {
    setEditing(null);
    setName("");
    setTagline("");
    setDescription("");
    setLogoUrl("");
    setIsFeatured(true);
    setIsActive(true);
    setDisplayOrder("0");
    setModalOpen(true);
  }

  function openEdit(brand: Brand) {
    setEditing(brand);
    setName(brand.name);
    setTagline(brand.tagline ?? "");
    setDescription(brand.description ?? "");
    setLogoUrl(brand.logo_url ?? "");
    setIsFeatured(brand.is_featured);
    setIsActive(brand.is_active ?? true);
    setDisplayOrder(String(brand.display_order));
    setModalOpen(true);
  }

  async function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    try {
      const res = await uploadImageToStorage(file, "brands");
      setLogoUrl(res.image_url);
      showToast("Brand logo uploaded.", "success");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Logo upload failed.",
        "error"
      );
    } finally {
      setUploadingLogo(false);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      showToast("Brand name is required.", "error");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        tagline: tagline.trim() || null,
        description: description.trim() || null,
        logo_url: logoUrl.trim() || null,
        is_featured: isFeatured,
        is_active: isActive,
        display_order: Number(displayOrder) || 0,
      };

      if (editing) {
        await updateBrand(editing.id, payload);
        showToast("Brand updated.", "success");
      } else {
        await createBrand(payload);
        showToast("Brand added.", "success");
      }

      setModalOpen(false);
      await loadBrands();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Could not save brand.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteBrand(deleteTarget.id);
      showToast(`Deleted brand ${deleteTarget.name}.`, "success");
      setDeleteTarget(null);
      await loadBrands();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Could not delete brand.",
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
              Labels
            </span>
            <h1 className="font-headline text-headline-lg-mobile text-light-on-surface">
              Brands
            </h1>
          </div>
          <Button onClick={openNew}>
            <Plus className="w-4 h-4" />
            Add Brand
          </Button>
        </div>

        {loading ? (
          <LoadingState message="Loading brands..." />
        ) : error ? (
          <ErrorState message={error} onRetry={loadBrands} />
        ) : brands.length === 0 ? (
          <EmptyState
            title="No brands yet"
            description="Add brands like W, Biba, Wishful, and Jaipore to organise your catalogue."
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            {brands.map((brand) => (
              <article
                key={brand.id}
                className="p-gutter-lg rounded-sm bg-light-surface-container-lowest border border-light-outline-variant flex flex-col justify-between gap-gutter-md"
              >
                <div className="flex items-start justify-between gap-gutter-md">
                  <div className="flex items-center gap-gutter-md">
                    {brand.logo_url && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={brand.logo_url}
                        alt={brand.name}
                        className="w-12 h-12 object-contain rounded-sm bg-light-surface-container-low p-1"
                      />
                    )}
                    <div>
                      <div className="flex items-center gap-gutter-xs">
                        <h2 className="font-headline text-headline-md text-light-on-surface">
                          {brand.name}
                        </h2>
                        {brand.is_featured && (
                          <span className="px-1.5 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm uppercase">
                            Featured
                          </span>
                        )}
                        {brand.is_active === false && (
                          <span className="px-1.5 py-0.5 rounded-sm bg-light-surface-container-high text-light-on-surface-variant font-label text-label-sm uppercase">
                            Inactive
                          </span>
                        )}
                      </div>
                      <p className="font-label text-label-sm uppercase text-light-primary">
                        {brand.tagline ?? "Collection"} ·{" "}
                        {brand.product_count ?? 0} styles
                      </p>
                    </div>
                  </div>
                </div>

                {brand.description && (
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {brand.description}
                  </p>
                )}

                <div className="flex items-center gap-gutter-xs pt-gutter-xs border-t border-light-outline-variant/40">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openEdit(brand)}
                  >
                    <Edit className="w-3.5 h-3.5" />
                    Edit
                  </Button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(brand)}
                    className="ml-auto min-h-9 px-gutter-sm rounded-sm inline-flex items-center gap-1 font-label text-label-sm uppercase text-light-error hover:bg-light-error-container/40"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Brand" : "Add Brand"}
        variant="bottom-sheet"
      >
        <form onSubmit={handleSave} className="flex flex-col gap-gutter-md">
          <Input
            label="Brand Name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Biba"
          />
          <Input
            label="Tagline"
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
            placeholder="e.g. Festive Craft"
          />
          <div className="flex flex-col gap-gutter-xs">
            <label className="font-label text-label-md text-light-on-surface">
              Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-gutter-md py-gutter-sm rounded-sm bg-light-surface-container-lowest border border-light-outline-variant text-body-md"
            />
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface">
              Brand Logo (Optional)
            </span>
            <div className="flex items-center gap-gutter-sm">
              {logoUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={logoUrl}
                  alt="Brand logo preview"
                  className="w-12 h-12 object-contain border border-light-outline-variant rounded-sm"
                />
              )}
              <label className="min-h-[44px] px-gutter-md rounded-sm border border-light-outline-variant inline-flex items-center gap-gutter-xs cursor-pointer font-label text-label-md uppercase hover:bg-light-surface-container-low">
                <Upload className="w-4 h-4" />
                {uploadingLogo ? "Uploading..." : "Upload Logo"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleLogoUpload}
                />
              </label>
            </div>
          </div>

          <Input
            label="Display Order"
            type="number"
            inputMode="numeric"
            value={displayOrder}
            onChange={(e) => setDisplayOrder(e.target.value)}
          />

          <label className="flex items-center justify-between min-h-[40px] cursor-pointer">
            <span className="font-body text-body-md">Feature on Homepage</span>
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="w-5 h-5 rounded-sm text-light-primary"
            />
          </label>

          <label className="flex items-center justify-between min-h-[40px] cursor-pointer">
            <span className="font-body text-body-md">Active (Visible to Customers)</span>
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="w-5 h-5 rounded-sm text-light-primary"
            />
          </label>

          <Button type="submit" fullWidth size="lg" loading={saving}>
            {editing ? "Save Brand" : "Add Brand"}
          </Button>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        destructive
        title="Delete Brand?"
        description={`Delete "${deleteTarget?.name}"? Brands that still have products linked cannot be deleted until those products are reassigned.`}
        confirmLabel="Delete Brand"
      />
    </AdminShell>
  );
}
