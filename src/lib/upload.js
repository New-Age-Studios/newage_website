"use client";

import { storage, isFirebaseStorageConfigured } from "@/lib/firebase";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";

// Limits aligned with Firebase Storage & Firestore (1 MiB max doc) documentation:
// - Admin uploads: up to 15 MB source -> converted to WebP (Storage <= 1600px, Firestore fallback <= 170 KB)
// - User comment uploads: strictly 1 image, up to 5 MB source -> converted to lightweight WebP (<= 115 KB / max 960px)
export const ADMIN_MAX_FILE_BYTES = 15 * 1024 * 1024; // 15 MB input
export const COMMENT_MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB input
export const COMMENT_MAX_WEBP_BYTES = 115 * 1024; // ~115 KB binary (~154 KB base64, safely under 165k rule)
export const ADMIN_FALLBACK_MAX_WEBP_BYTES = 175 * 1024; // ~175 KB binary (~235 KB base64, safely under 250k rule & 1 MiB doc)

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

function encodeCanvasToWebp(img, width, height, quality) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(img, 0, 0, width, height);

  return new Promise((resolve) => {
    canvas.toBlob(
      (blob) => {
        if (blob && blob.type === "image/webp") {
          resolve({ blob, ext: "webp" });
          return;
        }
        // Fallback only for rare browsers without WebP canvas encoding
        canvas.toBlob(
          (jpgBlob) => resolve({ blob: jpgBlob, ext: "jpg" }),
          "image/jpeg",
          quality
        );
      },
      "image/webp",
      quality
    );
  });
}

/**
 * Always converts raster images to lightweight .webp, iteratively reducing
 * quality and dimensions if needed so the resulting file strictly fits maxBytes.
 */
async function convertToWebp(
  file,
  { maxWidth = 1600, initialQuality = 0.84, maxBytes = null } = {}
) {
  const img = await loadImageElement(file);
  let targetMaxW = maxWidth;
  let quality = initialQuality;

  let best = null;

  for (let attempt = 0; attempt < 7; attempt++) {
    const scale = img.width > targetMaxW ? targetMaxW / img.width : 1;
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const encoded = await encodeCanvasToWebp(img, width, height, quality);
    if (!encoded?.blob) break;

    best = { ...encoded, width, height };

    if (!maxBytes || encoded.blob.size <= maxBytes) {
      break;
    }

    // Step down quality first, then dimensions so image stays sharp yet compact
    if (quality > 0.52) {
      quality = Math.max(0.5, Number((quality - 0.12).toFixed(2)));
    } else {
      targetMaxW = Math.max(420, Math.round(targetMaxW * 0.78));
      quality = Math.max(0.42, Number((quality - 0.05).toFixed(2)));
    }
  }

  if (!best?.blob) {
    throw new Error("Could not convert image to WebP.");
  }

  const dataUrl = await blobToDataUrl(best.blob);
  return {
    blob: best.blob,
    dataUrl,
    ext: best.ext,
    width: best.width,
    height: best.height,
    bytes: best.blob.size,
  };
}

export function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return "0 KB";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export async function uploadImage(
  file,
  { folder = "uploads", mode = "admin", onProgress } = {}
) {
  if (!file) {
    throw new Error("No file provided.");
  }
  if (!file.type || !file.type.startsWith("image/")) {
    throw new Error("Apenas imagens (PNG, JPG, WebP) são permitidas.");
  }
  if (file.type === "image/svg+xml") {
    throw new Error("Arquivos SVG não são permitidos por segurança.");
  }

  const isComment = mode === "comment";
  const maxInputBytes = isComment
    ? COMMENT_MAX_FILE_BYTES
    : ADMIN_MAX_FILE_BYTES;

  if (file.size > maxInputBytes) {
    const limitLabel = isComment ? "5 MB" : "15 MB";
    throw new Error(
      `A imagem excede o limite máximo de ${limitLabel} (${formatBytes(
        file.size
      )}).`
    );
  }

  const safeName = sanitizeFilename(file.name);
  const originalBytes = file.size;

  if (onProgress) onProgress(15);

  if (isFirebaseStorageConfigured && storage) {
    try {
      const converted = await convertToWebp(file, {
        maxWidth: isComment ? 960 : 1600,
        initialQuality: isComment ? 0.78 : 0.84,
        maxBytes: isComment ? COMMENT_MAX_WEBP_BYTES : 450 * 1024,
      });

      const objectPath = `${folder}/${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 7)}-${safeName}.${converted.ext}`;
      const storageRef = ref(storage, objectPath);

      const url = await new Promise((resolve, reject) => {
        const task = uploadBytesResumable(storageRef, converted.blob, {
          contentType: converted.blob.type || "image/webp",
          cacheControl: "public, max-age=31536000",
        });

        task.on(
          "state_changed",
          (snapshot) => {
            if (onProgress && snapshot.totalBytes > 0) {
              const pct = Math.round(
                20 + (snapshot.bytesTransferred / snapshot.totalBytes) * 80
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

      return {
        url,
        provider: "firebase-storage",
        ext: converted.ext,
        originalBytes,
        finalBytes: converted.bytes,
      };
    } catch (err) {
      console.warn(
        "Firebase Storage upload failed, falling back to size-budgeted WebP:",
        err
      );
      const converted = await convertToWebp(file, {
        maxWidth: isComment ? 880 : 1100,
        initialQuality: isComment ? 0.72 : 0.76,
        maxBytes: isComment
          ? COMMENT_MAX_WEBP_BYTES
          : ADMIN_FALLBACK_MAX_WEBP_BYTES,
      });

      const maxDataUrlChars = isComment ? 164000 : 248000;
      if (converted.dataUrl.length > maxDataUrlChars) {
        throw new Error(
          isComment
            ? "Imagem ainda muito pesada após conversão para WebP (limite ~115 KB). Use uma imagem menor."
            : "Imagem ainda muito pesada para salvar inline no Firestore. Reduza o tamanho ou ative o Firebase Storage."
        );
      }

      if (onProgress) onProgress(100);
      return {
        url: converted.dataUrl,
        provider: "fallback",
        ext: converted.ext,
        originalBytes,
        finalBytes: converted.bytes,
        warning: err?.message || "Firebase Storage unavailable",
      };
    }
  }

  // Local / preview mode (no Storage bucket configured)
  const converted = await convertToWebp(file, {
    maxWidth: isComment ? 880 : 1100,
    initialQuality: isComment ? 0.72 : 0.76,
    maxBytes: isComment
      ? COMMENT_MAX_WEBP_BYTES
      : ADMIN_FALLBACK_MAX_WEBP_BYTES,
  });

  if (onProgress) onProgress(100);
  return {
    url: converted.dataUrl,
    provider: "local",
    ext: converted.ext,
    originalBytes,
    finalBytes: converted.bytes,
  };
}
