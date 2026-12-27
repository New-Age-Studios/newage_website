"use client";

import {
  Download,
  Users,
  Box,
  HardDrive,
  Calendar,
  Clock,
} from "lucide-react";

function formatCompactCount(num) {
  const n = Number(num) || 0;
  if (n >= 1000000) return `${(n / 1000000).toFixed(1).replace(/\.0$/, "")}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, "")}K`;
  return String(n);
}

function formatRelativeTime(isoDate, isPt) {
  if (!isoDate) return "—";
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return "—";
  const diffSec = Math.max(0, Math.floor((Date.now() - d.getTime()) / 1000));
  if (diffSec < 60) return isPt ? "agora" : "just now";
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return isPt ? `há ${mins} min` : `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) {
    return isPt
      ? `há ${hrs} ${hrs === 1 ? "hora" : "horas"}`
      : `${hrs} ${hrs === 1 ? "hour" : "hours"} ago`;
  }
  const days = Math.floor(hrs / 24);
  if (days < 30) {
    return isPt
      ? `há ${days} ${days === 1 ? "dia" : "dias"}`
      : `${days} ${days === 1 ? "day" : "days"} ago`;
  }
  const months = Math.floor(days / 30);
  if (months < 12) {
    return isPt
      ? `há ${months} ${months === 1 ? "mês" : "meses"}`
      : `${months} ${months === 1 ? "month" : "months"} ago`;
  }
  const years = Math.floor(months / 12);
  return isPt
    ? `há ${years} ${years === 1 ? "ano" : "anos"}`
    : `${years} ${years === 1 ? "year" : "years"} ago`;
}

export default function MsfsDownloadStatsCard({ product, lang = "pt-br" }) {
  const isPt = lang === "pt-br";
  if (!product?.isFree && !product?.downloadUrl) return null;

  const latestVersion =
    (Array.isArray(product.versions) && product.versions[0]?.version) ||
    product.version ||
    "1.0.0";

  const publishedDate = product.createdAt;
  const updatedDate = product.updatedAt || product.createdAt;

  const rows = [
    {
      icon: Download,
      label: "Downloads",
      value: formatCompactCount(product.downloads || 0),
    },
    {
      icon: Users,
      label: isPt ? "Downloads Únicos" : "Unique Downloads",
      value: formatCompactCount(product.uniqueDownloads || 0),
    },
    {
      icon: Box,
      label: isPt ? "Versão" : "Version",
      value: latestVersion,
    },
    ...(product.fileSize
      ? [
          {
            icon: HardDrive,
            label: isPt ? "Tamanho do Arquivo" : "File Size",
            value: product.fileSize,
          },
        ]
      : []),
    {
      icon: Calendar,
      label: isPt ? "Publicado" : "Published",
      value: formatRelativeTime(publishedDate, isPt),
      title: publishedDate
        ? new Date(publishedDate).toLocaleDateString(isPt ? "pt-BR" : "en-US")
        : "",
    },
    {
      icon: Clock,
      label: isPt ? "Atualizado" : "Updated",
      value: formatRelativeTime(updatedDate, isPt),
      title: updatedDate
        ? new Date(updatedDate).toLocaleDateString(isPt ? "pt-BR" : "en-US")
        : "",
    },
  ];

  return (
    <div
      className="mt-5 pt-5 flex flex-col gap-3"
      style={{ borderTop: "1px solid rgba(255,255,255,0.07)" }}
    >
      {rows.map((row) => {
        const Icon = row.icon;
        return (
          <div
            key={row.label}
            className="flex items-center justify-between gap-3 text-xs sm:text-[13px]"
          >
            <span className="flex items-center gap-2.5 text-white/55">
              <Icon size={15} className="text-white/40 shrink-0" />
              <span>{row.label}</span>
            </span>
            <span
              title={row.title || undefined}
              className="font-bold text-white tabular-nums text-right"
            >
              {row.value}
            </span>
          </div>
        );
      })}
    </div>
  );
}
