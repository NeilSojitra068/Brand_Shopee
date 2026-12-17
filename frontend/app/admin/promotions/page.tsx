"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Plus, Edit, Trash2, Upload, Calendar } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { Button } from "@/components/common/Button";
import { Input } from "@/components/common/Input";
import { Select } from "@/components/common/Select";
import { Modal } from "@/components/common/Modal";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/common/States";
import { useToast } from "@/components/common/ToastProvider";
import {
  createPromotion,
  deletePromotion,
  getAllPromotions,
  isPromotionExpired,
  updatePromotion,
} from "@/lib/services/promotions";
import { uploadImageToStorage } from "@/lib/services/storage";
import type { Promotion, PromotionStatus } from "@/types/database";

export default function AdminPromotionsPage() {
  const [promos, setPromos] = useState<Promotion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Promotion | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [badgeText, setBadgeText] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [linkUrl, setLinkUrl] = useState("/products");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [status, setStatus] = useState<PromotionStatus>("published");
  const [isBanner, setIsBanner] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Promotion | null>(null);
  const [deleting, setDeleting] = useState(false);

  const { showToast } = useToast();

  const loadPromos = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await getAllPromotions();
      setPromos(list);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load promotions."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPromos();
  }, [loadPromos]);

  function openNew() {
    setEditing(null);
    setTitle("");
    setDescription("");
    setBadgeText("THIS WEEK ONLY · IN BOUTIQUE");
    setImageUrl("");
    setLinkUrl("/products");
    setStartDate("");
    setEndDate("");
    setStatus("published");
    setIsBanner(false);
    setModalOpen(true);
  }

  function openEdit(promo: Promotion) {
    setEditing(promo);
    setTitle(promo.title);
    setDescription(promo.description ?? "");
    setBadgeText(promo.badge_text ?? "");
    setImageUrl(promo.image_url ?? "");
    setLinkUrl(promo.link_url ?? "/products");
    setStartDate(promo.start_date ? promo.start_date.slice(0, 10) : "");
    setEndDate(promo.end_date ? promo.end_date.slice(0, 10) : "");
    setStatus(promo.status);
    setIsBanner(promo.is_banner);
    setModalOpen(true);
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImg(true);
    try {
      const res = await uploadImageToStorage(file, "promotions");
      setImageUrl(res.image_url);
      showToast("Promotion image uploaded.", "success");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Image upload failed.",
        "error"
      );
    } finally {
      setUploadingImg(false);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      showToast("Promotion title is required.", "error");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim() || null,
        badge_text: badgeText.trim() || null,
        image_url: imageUrl.trim() || null,
        link_url: linkUrl.trim() || null,
        start_date: startDate ? new Date(startDate).toISOString() : null,
        end_date: endDate ? new Date(`${endDate}T23:59:59`).toISOString() : null,
        status,
        is_banner: isBanner,
      };

      if (editing) {
        await updatePromotion(editing.id, payload);
        showToast("Promotion updated.", "success");
      } else {
        await createPromotion(payload);
        showToast(
          status === "published" ? "Promotion published." : "Promotion saved.",
          "success"
        );
      }

      setModalOpen(false);
      await loadPromos();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Could not save promotion.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleQuickStatus(promo: Promotion, nextStatus: PromotionStatus) {
    try {
      await updatePromotion(promo.id, { status: nextStatus });
      showToast(
        nextStatus === "published"
          ? "Promotion published."
          : "Promotion deactivated.",
        "success"
      );
      await loadPromos();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Could not update status.",
        "error"
      );
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deletePromotion(deleteTarget.id);
      showToast("Promotion deleted.", "success");
      setDeleteTarget(null);
      await loadPromos();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Could not delete promotion.",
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
              Campaigns
            </span>
            <h1 className="font-headline text-headline-lg-mobile text-light-on-surface">
              Promotions &amp; Offers
            </h1>
          </div>
          <Button onClick={openNew}>
            <Plus className="w-4 h-4" />
            Add Offer
          </Button>
        </div>

        {loading ? (
          <LoadingState message="Loading promotions..." />
        ) : error ? (
          <ErrorState message={error} onRetry={loadPromos} />
        ) : promos.length === 0 ? (
          <EmptyState
            title="No promotions created yet"
            description="Create seasonal offers or announcement banners to highlight in-store deals."
          />
        ) : (
          <div className="flex flex-col gap-gutter-md">
            {promos.map((promo) => {
              const expired = isPromotionExpired(promo);
              const displayStatus = expired ? "expired" : promo.status;
              const badgeCls =
                displayStatus === "published"
                  ? "bg-light-tertiary-container text-light-on-tertiary-container"
                  : displayStatus === "expired"
                    ? "bg-light-error-container text-light-on-error-container"
                    : "bg-light-surface-container-high text-light-on-surface-variant";

              return (
                <article
                  key={promo.id}
                  className="p-gutter-lg rounded-sm bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-gutter-md"
                >
                  <div className="flex items-start justify-between gap-gutter-md">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-gutter-xs flex-wrap">
                        <span
                          className={`px-1.5 py-0.5 rounded-sm font-label text-label-sm uppercase ${badgeCls}`}
                        >
                          {displayStatus}
                        </span>
                        {promo.is_banner && (
                          <span className="px-1.5 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm uppercase">
                            Top Banner
                          </span>
                        )}
                      </div>
                      <h2 className="font-headline text-headline-md text-light-on-surface">
                        {promo.title}
                      </h2>
                      {promo.description && (
                        <p className="font-body text-body-sm text-light-on-surface-variant">
                          {promo.description}
                        </p>
                      )}
                      {(promo.start_date || promo.end_date) && (
                        <p className="flex items-center gap-1 font-body text-body-sm text-light-on-surface-variant">
                          <Calendar className="w-3.5 h-3.5 text-light-primary" />
                          <span>
                            {promo.start_date
                              ? new Date(promo.start_date).toLocaleDateString("en-IN")
                              : "Now"}{" "}
                            →{" "}
                            {promo.end_date
                              ? new Date(promo.end_date).toLocaleDateString("en-IN")
                              : "No expiry"}
                          </span>
                        </p>
                      )}
                    </div>
                    {promo.image_url && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={promo.image_url}
                        alt={promo.title}
                        className="w-20 h-14 object-cover rounded-sm shrink-0"
                      />
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-gutter-xs pt-gutter-xs border-t border-light-outline-variant/40">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openEdit(promo)}
                    >
                      <Edit className="w-3.5 h-3.5" />
                      Edit
                    </Button>
                    {promo.status === "published" ? (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleQuickStatus(promo, "inactive")}
                      >
                        Deactivate
                      </Button>
                    ) : (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => handleQuickStatus(promo, "published")}
                      >
                        Publish
                      </Button>
                    )}
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(promo)}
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

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Promotion" : "New Promotion"}
        variant="bottom-sheet"
      >
        <form onSubmit={handleSave} className="flex flex-col gap-gutter-md">
          <Input
            label="Offer Title"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Up to 40% Off Selected Biba & W Styles"
          />
          <Input
            label="Eyebrow / Badge Text"
            value={badgeText}
            onChange={(e) => setBadgeText(e.target.value)}
            placeholder="THIS WEEK ONLY · IN BOUTIQUE"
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

          <div className="grid grid-cols-2 gap-gutter-sm">
            <Input
              label="Start Date"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
            <Input
              label="End Date"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>

          <Input
            label="Destination Link (Optional)"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            placeholder="/products?brand=biba"
          />

          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface">
              Promotional Image (Optional)
            </span>
            <div className="flex items-center gap-gutter-sm">
              {imageUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={imageUrl}
                  alt="Promotion preview"
                  className="w-16 h-12 object-cover rounded-sm border border-light-outline-variant"
                />
              )}
              <label className="min-h-[44px] px-gutter-md rounded-sm border border-light-outline-variant inline-flex items-center gap-gutter-xs cursor-pointer font-label text-label-md uppercase hover:bg-light-surface-container-low">
                <Upload className="w-4 h-4" />
                {uploadingImg ? "Uploading..." : "Upload Image"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageUpload}
                />
              </label>
            </div>
          </div>

          <Select
            label="Status"
            value={status}
            onChange={(e) => setStatus(e.target.value as PromotionStatus)}
          >
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="inactive">Inactive</option>
          </Select>

          <label className="flex items-center justify-between min-h-[40px] cursor-pointer">
            <span className="font-body text-body-md">
              Show as Top Announcement Banner
            </span>
            <input
              type="checkbox"
              checked={isBanner}
              onChange={(e) => setIsBanner(e.target.checked)}
              className="w-5 h-5 rounded-sm text-light-primary"
            />
          </label>

          <Button type="submit" fullWidth size="lg" loading={saving}>
            {editing ? "Save Promotion" : "Save Promotion"}
          </Button>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        destructive
        title="Delete Promotion?"
        description={`Delete "${deleteTarget?.title}"?`}
        confirmLabel="Delete"
      />
    </AdminShell>
  );
}
