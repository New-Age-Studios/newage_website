"use client";

import { storage, isFirebaseStorageConfigured } from "@/lib/firebase";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";

const MAX_FILE_SIZE_BYTES = 20 * 1024 * 1024; // 20 MB

function sanitizeFilename(name = "image") {
  const base = name.replace(/\.[^/.]+$/, "");
  return (
    base
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "")
      .slice(0, 48) || "image"
  );
}

function loadImageElement(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(objectUrl);
      reject(err);
    };
    img.src = objectUrl;
  });
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

async function optimizeImage(file, { maxWidth = 1920, quality = 0.84 } = {}) {
  // Keep animated GIFs or SVGs as-is when uploading to Firebase Storage
  if (file.type === "image/gif" || file.type === "image/svg+xml") {
    const dataUrl = await blobToDataUrl(file);
    const ext = file.type === "image/gif" ? "gif" : "svg";
    return { blob: file, dataUrl, ext };
  }

  const img = await loadImageElement(file);
  const scale = img.width > maxWidth ? maxWidth / img.width : 1;
  const width = Math.max(1, Math.round(img.width * scale));
  const height = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(img, 0, 0, width, height);

  const tryEncode = (mimeType) =>
    new Promise((resolve) => {
      canvas.toBlob((blob) => resolve(blob), mimeType, quality);
    });

  let blob = await tryEncode("image/webp");
  let ext = "webp";
  if (!blob || blob.type !== "image/webp") {
    blob = await tryEncode("image/jpeg");
    ext = "jpg";
  }

  if (!blob) {
    blob = file;
    ext = (file.name.split(".").pop() || "png").toLowerCase();
  }

  const dataUrl = await blobToDataUrl(blob);
  return { blob, dataUrl, ext };
}

export async function uploadImage(
  file,
  { folder = "uploads", onProgress } = {}
) {
  if (!file) {
    throw new Error("No file provided.");
  }
  if (!file.type || !file.type.startsWith("image/")) {
    throw new Error("Only image files (PNG, JPG, WebP, GIF) are allowed.");
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error("Image exceeds the 20 MB size limit.");
  }

  const safeName = sanitizeFilename(file.name);

  if (isFirebaseStorageConfigured && storage) {
    try {
      const { blob, ext } = await optimizeImage(file, {
        maxWidth: 1920,
        quality: 0.86,
      });

      const objectPath = `${folder}/${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 7)}-${safeName}.${ext}`;
      const storageRef = ref(storage, objectPath);

      const url = await new Promise((resolve, reject) => {
        const task = uploadBytesResumable(storageRef, blob, {
          contentType: blob.type || "image/webp",
          cacheControl: "public, max-age=31536000",
        });

        task.on(
          "state_changed",
          (snapshot) => {
            if (onProgress && snapshot.totalBytes > 0) {
              const pct = Math.round(
                (snapshot.bytesTransferred / snapshot.totalBytes) * 100
              );
              onProgress(pct);
            }
          },
          (error) => reject(error),
          async () => {
            try {
              const downloadUrl = await getDownloadURL(task.snapshot.ref);
              resolve(downloadUrl);
            } catch (err) {
              reject(err);
            }
          }
        );
      });

      return { url, provider: "firebase-storage" };
    } catch (err) {
      console.warn(
        "Firebase Storage upload failed, falling back to compressed inline image:",
        err
      );
      const { dataUrl } = await optimizeImage(file, {
        maxWidth: 1000,
        quality: 0.72,
      });
      if (onProgress) onProgress(100);
      return {
        url: dataUrl,
        provider: "fallback",
        warning: err?.message || "Firebase Storage unavailable",
      };
    }
  }

  // Local / preview mode (Firebase Storage not yet configured in .env.local)
  if (onProgress) onProgress(30);
  const { dataUrl } = await optimizeImage(file, {
    maxWidth: 1100,
    quality: 0.76,
  });
  if (onProgress) onProgress(100);
  return { url: dataUrl, provider: "local" };
}
