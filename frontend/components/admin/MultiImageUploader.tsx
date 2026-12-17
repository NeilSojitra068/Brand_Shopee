"use client";

import React, { useRef } from "react";
import {
  Camera,
  Image as ImageIcon,
  X,
  ChevronLeft,
  ChevronRight,
  Star,
  AlertCircle,
  RotateCcw,
} from "lucide-react";
import {
  deleteStorageFiles,
  uploadImageToStorage,
} from "@/lib/services/storage";
import { useToast } from "@/components/common/ToastProvider";

export interface ManagedImage {
  localId: string;
  image_url: string;
  storage_path: string | null;
  is_cover: boolean;
  status: "uploaded" | "uploading" | "error";
  progress: number;
  errorMessage?: string;
  file?: File;
  fileSignature?: string;
  isPersisted?: boolean;
}

interface MultiImageUploaderProps {
  images: ManagedImage[];
  onChange: React.Dispatch<React.SetStateAction<ManagedImage[]>>;
  maxImages?: number;
}

export function MultiImageUploader({
  images,
  onChange,
  maxImages = 6,
}: MultiImageUploaderProps) {
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);
  const { showToast } = useToast();

  async function processUpload(localId: string, file: File) {
    try {
      const result = await uploadImageToStorage(file, "products", (pct) => {
        onChange((prev) =>
          prev.map((img) =>
            img.localId === localId ? { ...img, progress: pct } : img
          )
        );
      });

      onChange((prev) =>
        prev.map((img) =>
          img.localId === localId
            ? {
                ...img,
                image_url: result.image_url,
                storage_path: result.storage_path,
                status: "uploaded",
                progress: 100,
                errorMessage: undefined,
              }
            : img
        )
      );
      showToast("Photo uploaded.", "success");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Upload failed. Tap retry.";
      onChange((prev) =>
        prev.map((img) =>
          img.localId === localId
            ? { ...img, status: "error", errorMessage: message }
            : img
        )
      );
      showToast(message, "error");
    }
  }

  function handleFilesSelected(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;

    const remainingSlots = maxImages - images.length;
    if (remainingSlots <= 0) {
      showToast(`Maximum ${maxImages} photos allowed per product.`, "info");
      return;
    }

    const existingSignatures = new Set(
      images.map((i) => i.fileSignature).filter(Boolean)
    );

    const incoming = Array.from(fileList).slice(0, remainingSlots);
    const toAdd: ManagedImage[] = [];

    for (const file of incoming) {
      const sig = `${file.name}-${file.size}-${file.lastModified}`;
      if (existingSignatures.has(sig)) {
        showToast(`Skipped duplicate photo: ${file.name}`, "info");
        continue;
      }
      existingSignatures.add(sig);

      const previewUrl = URL.createObjectURL(file);
      const localId = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      toAdd.push({
        localId,
        image_url: previewUrl,
        storage_path: null,
        is_cover: images.length === 0 && toAdd.length === 0,
        status: "uploading",
        progress: 5,
        file,
        fileSignature: sig,
        isPersisted: false,
      });
    }

    if (toAdd.length === 0) return;

    onChange((prev) => [...prev, ...toAdd]);
    toAdd.forEach((item) => {
      if (item.file) {
        processUpload(item.localId, item.file);
      }
    });
  }

  function handleRemove(localId: string) {
    const target = images.find((img) => img.localId === localId);
    if (
      target &&
      !target.isPersisted &&
      target.status === "uploaded" &&
      target.storage_path
    ) {
      deleteStorageFiles([target.storage_path]).catch(() => {});
    }

    onChange((prev) => {
      const filtered = prev.filter((img) => img.localId !== localId);
      if (filtered.length > 0 && !filtered.some((img) => img.is_cover)) {
        filtered[0] = { ...filtered[0], is_cover: true };
      }
      return filtered;
    });
  }

  function handleSetCover(localId: string) {
    onChange((prev) =>
      prev.map((img) => ({
        ...img,
        is_cover: img.localId === localId,
      }))
    );
  }

  function handleMove(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= images.length) return;
    onChange((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(target, 0, moved);
      return copy;
    });
  }

  function handleRetry(item: ManagedImage) {
    if (!item.file) return;
    onChange((prev) =>
      prev.map((img) =>
        img.localId === item.localId
          ? { ...img, status: "uploading", progress: 5, errorMessage: undefined }
          : img
      )
    );
    processUpload(item.localId, item.file);
  }

  return (
    <section aria-label="Product Photos" className="flex flex-col gap-gutter-md">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Product Photos
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Tap star to set cover · Use arrows to reorder
          </p>
        </div>
        <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
          {images.length} / {maxImages}
        </span>
      </div>

      {/* Hidden File Inputs */}
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => {
          handleFilesSelected(e.target.files);
          e.target.value = "";
        }}
      />
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          handleFilesSelected(e.target.files);
          e.target.value = "";
        }}
      />

      {/* Smartphone Camera & Gallery Buttons */}
      <div className="grid grid-cols-2 gap-gutter-sm">
        <button
          type="button"
          onClick={() => cameraInputRef.current?.click()}
          disabled={images.length >= maxImages}
          className="min-h-[48px] px-gutter-md rounded-sm bg-light-primary text-light-on-primary inline-flex items-center justify-center gap-gutter-xs font-label text-label-md uppercase disabled:opacity-50"
        >
          <Camera className="w-5 h-5" />
          Take Photo
        </button>
        <button
          type="button"
          onClick={() => galleryInputRef.current?.click()}
          disabled={images.length >= maxImages}
          className="min-h-[48px] px-gutter-md rounded-sm border border-light-on-surface bg-light-surface-container-lowest text-light-on-surface inline-flex items-center justify-center gap-gutter-xs font-label text-label-md uppercase disabled:opacity-50"
        >
          <ImageIcon className="w-5 h-5" />
          From Gallery
        </button>
      </div>

      {/* Preview Grid */}
      {images.length > 0 && (
        <div className="grid grid-cols-3 gap-gutter-sm">
          {images.map((img, idx) => (
            <div
              key={img.localId}
              className={`relative aspect-[3/4] rounded-sm overflow-hidden bg-light-surface-container ${
                img.status === "error"
                  ? "border border-light-error bg-light-error-container"
                  : img.is_cover
                    ? "border-2 border-light-primary"
                    : "border border-light-outline-variant"
              }`}
            >
              {img.status === "error" ? (
                <div className="w-full h-full flex flex-col items-center justify-center p-2 text-center gap-1">
                  <AlertCircle className="w-6 h-6 text-light-on-error-container" />
                  <span className="font-label text-label-sm text-light-on-error-container">
                    Failed
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRetry(img)}
                    className="mt-1 px-2 py-1 rounded-sm bg-light-error text-light-on-error font-label text-label-sm uppercase inline-flex items-center gap-1"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Retry
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemove(img.localId)}
                    aria-label="Remove failed photo"
                    className="absolute top-1.5 right-1.5 w-7 h-7 rounded-full bg-light-on-surface/80 text-light-on-primary flex items-center justify-center"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.image_url}
                    alt={`Product photo ${idx + 1}`}
                    className={`w-full h-full object-cover object-top ${
                      img.status === "uploading" ? "opacity-50" : ""
                    }`}
                  />

                  {img.status === "uploading" ? (
                    <div className="absolute inset-0 bg-light-on-surface/75 flex flex-col items-center justify-center p-2 gap-1 text-light-on-primary">
                      <span className="font-mono text-mono-md tabular-nums">
                        {img.progress}%
                      </span>
                      <div className="w-full h-1.5 rounded-full bg-light-surface/30 overflow-hidden">
                        <div
                          className="h-full bg-light-surface transition-all"
                          style={{ width: `${img.progress}%` }}
                        />
                      </div>
                      <span className="font-label text-label-sm">
                        Uploading
                      </span>
                    </div>
                  ) : (
                    <>
                      {/* Cover Star / Badge */}
                      <button
                        type="button"
                        onClick={() => handleSetCover(img.localId)}
                        aria-label={
                          img.is_cover ? "Cover photo" : "Set as cover photo"
                        }
                        className={`absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-sm font-label text-label-sm uppercase inline-flex items-center gap-0.5 ${
                          img.is_cover
                            ? "bg-light-primary text-light-on-primary"
                            : "bg-light-surface/90 text-light-on-surface border border-light-outline-variant"
                        }`}
                      >
                        <Star
                          className={`w-3 h-3 ${img.is_cover ? "fill-current" : ""}`}
                        />
                        {img.is_cover ? "Cover" : ""}
                      </button>

                      {/* Remove */}
                      <button
                        type="button"
                        onClick={() => handleRemove(img.localId)}
                        aria-label={`Remove photo ${idx + 1}`}
                        className="absolute top-1.5 right-1.5 w-7 h-7 rounded-full bg-light-on-surface/80 text-light-on-primary flex items-center justify-center"
                      >
                        <X className="w-4 h-4" />
                      </button>

                      {/* Reorder Arrows */}
                      <div className="absolute bottom-1.5 inset-x-1.5 flex items-center justify-between gap-1">
                        {idx > 0 ? (
                          <button
                            type="button"
                            onClick={() => handleMove(idx, -1)}
                            aria-label="Move left"
                            className="w-7 h-7 rounded-sm bg-light-surface/90 text-light-on-surface flex items-center justify-center"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                        ) : (
                          <span />
                        )}
                        {idx < images.length - 1 && (
                          <button
                            type="button"
                            onClick={() => handleMove(idx, 1)}
                            aria-label="Move right"
                            className="w-7 h-7 rounded-sm bg-light-surface/90 text-light-on-surface flex items-center justify-center"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </>
                  )}
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
