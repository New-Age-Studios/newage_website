"use client";

import { useState } from "react";
import { History, ChevronDown, ChevronUp } from "lucide-react";

function formatVersionDate(dateStr, isPt) {
  if (!dateStr) return "";
  try {
    // Handle YYYY-MM-DD cleanly without timezone shifting back a day
    const normalized = /^\d{4}-\d{2}-\d{2}$/.test(dateStr)
      ? `${dateStr}T12:00:00Z`
      : dateStr;
    const d = new Date(normalized);
    if (Number.isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString(isPt ? "pt-BR" : "en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
}

export default function VersionHistoryCard({ product, lang = "pt-br" }) {
  const isPt = lang === "pt-br";
  const versions = Array.isArray(product?.versions) ? product.versions : [];
  const [openIds, setOpenIds] = useState({});
  const [expandedFullIds, setExpandedFullIds] = useState({});
  const [showAllVersions, setShowAllVersions] = useState(false);

  if (versions.length === 0) return null;

  const visibleVersions = showAllVersions ? versions : versions.slice(0, 5);

  const toggleOpen = (id) => {
    setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div
      className="mt-4 rounded-2xl overflow-hidden"
      style={{
        background: "#191919",
        border: "1px solid rgba(255,255,255,0.07)",
      }}
    >
      {/* Header */}
      <div
        className="px-5 py-4 flex items-center justify-between gap-2"
        style={{ borderBottom: "1px solid rgba(255,255,255,0.07)" }}
      >
        <div className="flex items-center gap-2">
          <History size={16} className="text-white/75" />
          <h3
            className="text-base font-extrabold text-white"
            style={{ fontFamily: "'Barlow', sans-serif" }}
          >
            {isPt ? "Histórico de Versões" : "Version History"}
          </h3>
        </div>
        <span className="text-xs text-white/45 font-medium tabular-nums">
          {versions.length}{" "}
          {isPt
            ? versions.length === 1
              ? "versão"
              : "versões"
            : versions.length === 1
            ? "version"
            : "versions"}
        </span>
      </div>

      {/* Accordion list */}
      <div className="divide-y divide-white/[0.06]">
        {visibleVersions.map((entry, idx) => {
          const isCurrent = idx === 0;
          const isOpen = Boolean(openIds[entry.id]);
          const text = String(entry.changelog || "").trim();
          const lines = text.split("\n");
          const isLong = lines.length > 8 || text.length > 420;
          const showFull = Boolean(expandedFullIds[entry.id]);
          const displayText =
            isLong && !showFull
              ? `${lines.slice(0, 8).join("\n").slice(0, 420)}...`
              : text;

          return (
            <div
              key={entry.id || `${entry.version}-${idx}`}
              style={{
                background: isOpen ? "rgba(255,255,255,0.02)" : "transparent",
              }}
            >
              <button
                type="button"
                onClick={() => toggleOpen(entry.id)}
                className="w-full px-5 py-3.5 flex items-center justify-between gap-2 hover:bg-white/[0.03] transition-colors cursor-pointer text-left"
              >
                <div className="flex items-center gap-2 min-w-0 flex-wrap">
                  <span
                    className="font-mono text-xs font-bold px-2.5 py-1 rounded-full text-white"
                    style={{
                      background: "#141414",
                      border: "1px solid rgba(255,255,255,0.14)",
                    }}
                  >
                    {entry.version}
                  </span>
                  {isCurrent && (
                    <span
                      className="text-[11px] font-bold px-2 py-0.5 rounded-full"
                      style={{
                        background: "rgba(249,115,22,0.16)",
                        color: "#fb923c",
                        border: "1px solid rgba(249,115,22,0.3)",
                      }}
                    >
                      {isPt ? "(Atual)" : "(Current)"}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0 text-xs text-white/45">
                  <span>{formatVersionDate(entry.date, isPt)}</span>
                  {isOpen ? (
                    <ChevronUp size={15} className="text-white/60" />
                  ) : (
                    <ChevronDown size={15} className="text-white/45" />
                  )}
                </div>
              </button>

              {isOpen && (
                <div className="px-5 pb-4 pt-1">
                  <div className="text-xs sm:text-[13px] text-white/75 leading-relaxed whitespace-pre-line break-words [overflow-wrap:anywhere]">
                    {displayText}
                  </div>
                  {isLong && (
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedFullIds((prev) => ({
                          ...prev,
                          [entry.id]: !prev[entry.id],
                        }))
                      }
                      className="mt-3 text-xs font-bold text-[#f97316] hover:underline cursor-pointer"
                    >
                      {showFull
                        ? isPt
                          ? "Mostrar menos"
                          : "Show less"
                        : isPt
                        ? "Ver changelog completo"
                        : "Show full changelog"}
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {versions.length > 5 && (
        <div
          className="px-5 py-3 text-center"
          style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}
        >
          <button
            type="button"
            onClick={() => setShowAllVersions((v) => !v)}
            className="text-xs font-bold text-[#f97316] hover:underline cursor-pointer"
          >
            {showAllVersions
              ? isPt
                ? "Mostrar menos versões"
                : "Show fewer versions"
              : isPt
              ? `Ver todas as ${versions.length} versões`
              : `Show all ${versions.length} versions`}
          </button>
        </div>
      )}
    </div>
  );
}
