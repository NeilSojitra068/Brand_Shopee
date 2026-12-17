import { adminFetch } from "@/lib/api-client";

const MAX_FILE_SIZE_MB = 12;
const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
];

export interface UploadedImageResult {
  image_url: string;
  storage_path: string;
}

/**
 * Validates, resizes, and compresses an image on the client before uploading.
 * Optimised for smartphone camera photos (iPhone/Android) on mobile connections.
 */
export async function compressImageFile(
  file: File,
  maxDimension = 1600,
  quality = 0.82
): Promise<Blob> {
  if (!ALLOWED_TYPES.includes(file.type) && !file.type.startsWith("image/")) {
    throw new Error(
      "Unsupported file type. Please select a JPG, PNG, or WebP image."
    );
  }

  if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
    throw new Error(`Image exceeds ${MAX_FILE_SIZE_MB}MB limit.`);
  }

  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      let { width, height } = img;

      if (width > maxDimension || height > maxDimension) {
        const ratio = Math.min(maxDimension / width, maxDimension / height);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(file);
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            resolve(file);
            return;
          }
          resolve(blob);
        },
        "image/webp",
        quality
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Could not read image file. Please try another photo."));
    };

    img.src = objectUrl;
  });
}

export async function uploadImageToStorage(
  file: File,
  folder: "products" | "brands" | "promotions" | "store",
  onProgress?: (pct: number) => void
): Promise<UploadedImageResult> {
  onProgress?.(15);
  const compressed = await compressImageFile(file);
  onProgress?.(45);

  const formData = new FormData();
  formData.append(
    "file",
    new File([compressed], `${Date.now()}.webp`, { type: "image/webp" })
  );
  formData.append("folder", folder);

  const res = await adminFetch("/api/admin/storage", {
    method: "POST",
    body: formData,
  });

  onProgress?.(90);

  const payload = await res.json();
  if (!res.ok) {
    throw new Error(payload.error ?? "Image upload failed.");
  }

  onProgress?.(100);
  return payload as UploadedImageResult;
}

export async function deleteStorageFiles(paths: string[]): Promise<void> {
  if (paths.length === 0) return;

  await adminFetch("/api/admin/storage", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ paths }),
  });
}
