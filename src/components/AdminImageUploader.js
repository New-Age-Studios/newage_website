"use client";

import { useRef, useState } from "react";
import { Upload, X, Image as ImageIcon, Loader2, Cloud } from "lucide-react";
import { uploadImage, formatBytes } from "@/lib/upload";

export default function AdminImageUploader({
  label,
  value,
  onChange,
  folder = "uploads",
  multiple = false,
  required = false,
  placeholder = "https://... ou /images/...",
  isPt = true,
  storageActive = false,
  onNotify,
}) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");

  const items = multiple
    ? (value || "")
        .split("\n")
        .map((u) => u.trim())
        .filter(Boolean)
    : value?.trim()
    ? [value.trim()]
    : [];

  const handleFiles = async (fileList) => {
    const files = Array.from(fileList || []).filter((f) =>
      f.type?.startsWith("image/")
    );
    if (files.length === 0) return;

    setError("");
    setUploading(true);
    setProgress(0);

    try {
      const targetFiles = multiple ? files : [files[0]];
      const uploadedUrls = [];
      let usedProvider = "local";
      let lastStats = null;

      for (let i = 0; i < targetFiles.length; i++) {
        const res = await uploadImage(targetFiles[i], {
          folder,
          mode: "admin",
          onProgress: (pct) => {
            const overall = Math.round(
              ((i + pct / 100) / targetFiles.length) * 100
            );
            setProgress(overall);
          },
        });
        uploadedUrls.push(res.url);
        usedProvider = res.provider;
        lastStats = res;
      }

      if (multiple) {
        const merged = Array.from(new Set([...items, ...uploadedUrls]));
        onChange(merged.join("\n"));
      } else {
        onChange(uploadedUrls[0]);
      }

      if (onNotify) {
        const statsSuffix =
          uploadedUrls.length === 1 && lastStats?.finalBytes
            ? ` (.${lastStats.ext || "webp"} · ${formatBytes(lastStats.finalBytes)})`
            : " (.webp)";
        if (usedProvider === "firebase-storage") {
          onNotify(
            isPt
              ? `${uploadedUrls.length} imagem(ns) convertida(s) e enviada(s) ao Firebase Storage${statsSuffix}!`
              : `${uploadedUrls.length} image(s) converted and uploaded to Firebase Storage${statsSuffix}!`
          );
        } else if (usedProvider === "fallback") {
          onNotify(
            isPt
              ? `Imagem convertida para WebP otimizado${statsSuffix} e salva no cadastro.`
              : `Image converted to optimized WebP${statsSuffix} and saved inline.`
          );
        } else {
          onNotify(
            isPt
              ? `${uploadedUrls.length} imagem(ns) convertida(s) para WebP${statsSuffix}!`
              : `${uploadedUrls.length} image(s) converted to WebP${statsSuffix}!`
          );
        }
      }
    } catch (err) {
      setError(
        err?.message ||
          (isPt ? "Erro ao enviar imagem." : "Failed to upload image.")
      );
    } finally {
      setUploading(false);
      setProgress(0);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const handleRemove = (indexToRemove) => {
    if (multiple) {
      const next = items.filter((_, i) => i !== indexToRemove);
      onChange(next.join("\n"));
    } else {
      onChange("");
    }
  };

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between gap-2">
        <label className="block text-xs font-bold text-white/70">{label}</label>
        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-white/40">
          <Cloud size={11} className={storageActive ? "text-green-400" : "text-[#f97316]"} />
          {storageActive
            ? "Firebase Storage"
            : isPt
            ? "Upload otimizado (Local / Firebase)"
            : "Optimized Upload (Local / Firebase)"}
        </span>
      </div>

      {/* Dropzone + File Picker */}
      <div
        onClick={() => !uploading && inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (!uploading) handleFiles(e.dataTransfer.files);
        }}
        className="rounded-xl p-4 border-2 border-dashed transition-all cursor-pointer flex flex-col items-center justify-center text-center gap-2"
        style={{
          borderColor: dragging
            ? "#f97316"
            : "rgba(255,255,255,0.12)",
          background: dragging
            ? "rgba(249,115,22,0.08)"
            : "rgba(255,255,255,0.025)",
        }}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple={multiple}
          onChange={(e) => handleFiles(e.target.files)}
          className="hidden"
        />

        {uploading ? (
          <div className="w-full max-w-xs flex flex-col items-center gap-2 py-1">
            <div className="flex items-center gap-2 text-xs font-bold text-[#f97316]">
              <Loader2 size={15} className="animate-spin" />
              <span>
                {isPt ? `Enviando... ${progress}%` : `Uploading... ${progress}%`}
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-[#f97316] transition-all duration-200"
                style={{ width: `${Math.max(8, progress)}%` }}
              />
            </div>
          </div>
        ) : (
          <>
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{
                background: "rgba(249,115,22,0.12)",
                color: "#f97316",
              }}
            >
              <Upload size={17} />
            </div>
            <div>
              <p className="text-xs font-bold text-white/85">
                {multiple
                  ? isPt
                    ? "Clique ou arraste uma ou mais imagens aqui"
                    : "Click or drag one or more images here"
                  : isPt
                  ? "Clique ou arraste uma imagem do computador"
                  : "Click or drag an image from your computer"}
              </p>
              <p className="text-[11px] text-white/40 mt-0.5">
                {isPt
                  ? "PNG, JPG, WebP ou GIF (otimização automática p/ WebP)"
                  : "PNG, JPG, WebP or GIF (auto-optimized to WebP)"}
              </p>
            </div>
          </>
        )}
      </div>

      {/* Live Previews */}
      {items.length > 0 && (
        <div
          className={
            multiple
              ? "grid grid-cols-3 sm:grid-cols-4 gap-2.5"
              : "relative rounded-xl overflow-hidden border border-white/10 bg-black/40 h-40"
          }
        >
          {items.map((src, idx) => (
            <div
              key={`${idx}-${src.slice(0, 32)}`}
              className={
                multiple
                  ? "relative rounded-lg overflow-hidden border border-white/10 bg-black/40 aspect-video group"
                  : "relative w-full h-full group"
              }
            >
              <img
                src={src}
                alt={`Preview ${idx + 1}`}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemove(idx);
                }}
                title={isPt ? "Remover imagem" : "Remove image"}
                className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/75 hover:bg-red-500 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X size={13} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Optional Direct URL Input */}
      {multiple ? (
        <textarea
          rows={2}
          placeholder={
            isPt
              ? "Ou cole URLs extras aqui (1 por linha)..."
              : "Or paste extra image URLs here (1 per line)..."
          }
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full px-3.5 py-2 rounded-xl text-xs text-white bg-white/5 border border-white/10 outline-none focus:border-[#f97316]"
        />
      ) : (
        <div className="relative">
          <ImageIcon
            size={14}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/35"
          />
          <input
            type="text"
            required={required}
            placeholder={
              isPt
                ? `Ou cole uma URL (${placeholder})`
                : `Or paste an image URL (${placeholder})`
            }
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-full pl-9 pr-3.5 py-2.5 rounded-xl text-xs sm:text-sm text-white bg-white/5 border border-white/10 outline-none focus:border-[#f97316]"
          />
        </div>
      )}

      {error && <p className="text-xs text-red-400 font-medium">{error}</p>}
    </div>
  );
}
