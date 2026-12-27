"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ChevronRight, Check, Plane, Download } from "lucide-react";
import { getMsfsProducts, getProductReviews } from "@/lib/store";
import { parseLocalizedDescription } from "@/lib/tebex";
import ProductGallery from "@/components/ProductGallery";
import MsfsPurchasePanel from "@/components/MsfsPurchasePanel";
import KofiDonateButton from "@/components/KofiDonateButton";
import ProductReviewsSection from "@/components/ProductReviewsSection";
import UserReviewsCard from "@/components/UserReviewsCard";
import VersionHistoryCard from "@/components/VersionHistoryCard";
import MsfsDownloadStatsCard from "@/components/MsfsDownloadStatsCard";
import { useCurrency } from "@/components/CurrencyProvider";

export default function MsfsDetailClient({
  productId,
  initialProduct = null,
  initialProducts = [],
  lang = "en",
  dict = {},
}) {
  const isPt = lang === "pt-br";
  const { formatPrice } = useCurrency();
  const [products, setProducts] = useState(initialProducts);
  const [product, setProduct] = useState(
    initialProduct ||
      initialProducts.find((p) => p.id.toString() === String(productId)) ||
      null
  );
  const [loading, setLoading] = useState(!initialProduct);
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getMsfsProducts()
      .then((items) => {
        if (!active || !Array.isArray(items)) return;
        setProducts(items);
        const found = items.find((p) => p.id.toString() === String(productId));
        setProduct(found || null);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    setReviewsLoading(true);
    getProductReviews(productId, "msfs")
      .then((items) => {
        if (active && Array.isArray(items)) setReviews(items);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setReviewsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [productId]);

  if (loading && !product) {
    return (
      <div
        style={{
          background: "#141414",
          minHeight: "100vh",
          paddingTop: 80,
          fontFamily: "'Inter', sans-serif",
        }}
        className="flex items-center justify-center"
      >
        <div className="w-8 h-8 border-4 border-white/15 border-t-[#f97316] rounded-full animate-spin" />
      </div>
    );
  }

  if (!product) {
    return (
      <div
        style={{
          background: "#141414",
          minHeight: "100vh",
          paddingTop: 80,
          fontFamily: "'Inter', sans-serif",
        }}
        className="flex items-center justify-center"
      >
        <div className="text-center">
          <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 14 }}>
            {dict.product?.not_found || "Product not found."}
          </p>
          <Link
            href={`/${lang}/flight-simulator`}
            style={{
              color: "#f97316",
              fontSize: 14,
              marginTop: 12,
              display: "inline-block",
            }}
          >
            {isPt
              ? "← Voltar para Flight Simulator"
              : "← Back to Flight Simulator"}
          </Link>
        </div>
      </div>
    );
  }

  const showMarketplaceTag = product.hasMarketplaceTag || !product.isFree;

  return (
    <div
      style={{
        fontFamily: "'Inter', sans-serif",
        background: "#141414",
        minHeight: "100vh",
        paddingTop: 80,
      }}
    >
      <div className="container mx-auto max-w-[1200px] px-6 lg:px-12 py-10">
        {/* Breadcrumb */}
        <nav
          className="flex items-center gap-1.5 mb-8 text-xs flex-wrap"
          style={{ color: "rgba(255,255,255,0.35)" }}
        >
          <Link href={`/${lang}`} className="hover:text-white transition-colors">
            {dict.navbar?.home || "Home"}
          </Link>
          <ChevronRight size={12} />
          <Link
            href={`/${lang}/flight-simulator`}
            className="hover:text-white transition-colors"
          >
            Flight Simulator
          </Link>
          <ChevronRight size={12} />
          <Link
            href={`/${lang}/flight-simulator?category=${encodeURIComponent(
              product.category || "All"
            )}`}
            className="hover:text-white transition-colors"
          >
            {product.category || "MSFS"}
          </Link>
          <ChevronRight size={12} />
          <span style={{ color: "rgba(255,255,255,0.7)" }}>{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6 lg:gap-10 items-start w-full max-w-full">
          {/* Gallery */}
          <div className="order-1 lg:col-start-1 lg:row-start-1 w-full max-w-full overflow-hidden">
            <ProductGallery key={product.id} product={product} />
          </div>

          {/* Right Panel */}
          <div className="order-2 lg:order-none lg:col-start-2 lg:row-start-1 lg:row-span-2 w-full max-w-full">
            <div
              className="rounded-2xl p-6"
              style={{
                background: "#191919",
                border: "1px solid rgba(255,255,255,0.07)",
              }}
            >
              <h1
                className="mb-2"
                style={{
                  fontSize: "1.5rem",
                  fontWeight: 800,
                  color: "#f2f2f2",
                  fontFamily: "'Barlow', sans-serif",
                }}
              >
                {product.name}
              </h1>

              {/* Tags */}
              <div className="flex items-center gap-2 flex-wrap mb-5">
                {showMarketplaceTag && (
                  <span
                    className="inline-flex items-center gap-1.5 text-xs px-2.5 py-0.5 rounded-full font-bold"
                    style={{
                      background: "rgba(249,115,22,0.15)",
                      color: "#f97316",
                      border: "1px solid rgba(249,115,22,0.3)",
                    }}
                  >
                    <Plane size={12} />
                    Marketplace MSFS
                  </span>
                )}
                {product.isFree && (
                  <span
                    className="inline-flex items-center gap-1 text-xs px-2.5 py-0.5 rounded-full font-bold"
                    style={{
                      background: "rgba(34,197,94,0.15)",
                      color: "#4ade80",
                      border: "1px solid rgba(34,197,94,0.3)",
                    }}
                  >
                    <Download size={12} />
                    {isPt ? "Download Grátis" : "Free Download"}
                  </span>
                )}
                <span
                  className="text-xs px-2 py-0.5 rounded-full"
                  style={{
                    background: "rgba(255,255,255,0.07)",
                    color: "rgba(255,255,255,0.5)",
                    border: "1px solid rgba(255,255,255,0.1)",
                  }}
                >
                  {product.category || "MSFS"}
                </span>
                {product.simulatorVersion && (
                  <span
                    className="text-xs px-2 py-0.5 rounded-full"
                    style={{
                      background: "rgba(255,255,255,0.05)",
                      color: "rgba(255,255,255,0.45)",
                      border: "1px solid rgba(255,255,255,0.08)",
                    }}
                  >
                    {product.simulatorVersion}
                  </span>
                )}
              </div>

              {/* Price */}
              <p
                className="mb-6"
                style={{
                  fontSize: "1.75rem",
                  fontWeight: 800,
                  color: product.isFree ? "#4ade80" : "#f97316",
                  fontFamily: "'Barlow', sans-serif",
                }}
              >
                {product.isFree || product.priceUSD === 0
                  ? dict.product?.free || (isPt ? "GRÁTIS" : "FREE")
                  : formatPrice(product.priceUSD)}
              </p>

              {/* Action Button */}
              <MsfsPurchasePanel
                product={product}
                lang={lang}
                onDownloaded={(counts) =>
                  setProduct((prev) =>
                    prev
                      ? {
                          ...prev,
                          downloads: counts.downloads ?? prev.downloads,
                          uniqueDownloads:
                            counts.uniqueDownloads ?? prev.uniqueDownloads,
                        }
                      : prev
                  )
                }
              />

              {product.isFree && (
                <KofiDonateButton dict={dict.product} lang={lang} />
              )}

              {/* Downloadable Stats (Downloads, Unique Downloads, Version, File Size, Published, Updated) */}
              <MsfsDownloadStatsCard product={product} lang={lang} />

              <div
                className="mt-6 pt-5"
                style={{ borderTop: "1px solid rgba(255,255,255,0.07)" }}
              >
                <div className="flex flex-col gap-3">
                  {[
                    {
                      label: isPt
                        ? showMarketplaceTag
                          ? "Marketplace Oficial MSFS"
                          : "Entrega Direta"
                        : showMarketplaceTag
                        ? "Official MSFS Marketplace"
                        : "Direct Download",
                      detail: isPt
                        ? showMarketplaceTag
                          ? "Instalação e atualizações direto dentro do simulador"
                          : "Liberado para membros do Discord New Age Studios"
                        : showMarketplaceTag
                        ? "In-sim installation and automatic updates"
                        : "Unlocked for New Age Studios Discord members",
                    },
                    {
                      label: dict.product?.free_updates,
                      detail: dict.product?.free_updates_desc,
                    },
                    {
                      label: dict.product?.support_24_7,
                      detail: dict.product?.support_24_7_desc,
                    },
                  ].map((item) => (
                    <div key={item.label} className="flex items-start gap-2.5">
                      <div
                        className="w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                        style={{
                          background: "rgba(34,197,94,0.15)",
                          color: "#22c55e",
                        }}
                      >
                        <Check size={9} strokeWidth={3} />
                      </div>
                      <div>
                        <p
                          className="text-xs"
                          style={{ color: "#f2f2f2", fontWeight: 600 }}
                        >
                          {item.label}
                        </p>
                        <p
                          className="text-xs"
                          style={{ color: "rgba(255,255,255,0.35)" }}
                        >
                          {item.detail}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* User Reviews Breakdown Card (Right Sidebar) */}
            <UserReviewsCard reviews={reviews} lang={lang} />

            {/* Version History Card (Below User Reviews) */}
            <VersionHistoryCard product={product} lang={lang} />

            {/* Related MSFS Addons */}
            <div
              className="mt-4 rounded-2xl p-5"
              style={{
                background: "#191919",
                border: "1px solid rgba(255,255,255,0.07)",
              }}
            >
              <p
                className="text-xs mb-3"
                style={{
                  color: "rgba(255,255,255,0.4)",
                  fontWeight: 600,
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                }}
              >
                {isPt ? "Mais de Flight Simulator" : "More Flight Simulator"}
              </p>
              <div className="flex flex-col gap-2">
                {products
                  .filter((p) => p.id !== product.id)
                  .slice(0, 3)
                  .map((p) => (
                    <Link
                      key={p.id}
                      href={`/${lang}/flight-simulator/view/?id=${encodeURIComponent(
                        p.id
                      )}`}
                      className="flex items-center gap-3 rounded-xl p-2.5 transition-colors hover:bg-white/5"
                    >
                      <div className="w-10 h-10 rounded-lg shrink-0 overflow-hidden relative bg-black/40">
                        <img
                          src={p.image}
                          alt=""
                          className="absolute inset-0 w-full h-full object-cover opacity-75"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p
                          className="text-xs truncate"
                          style={{ color: "#f2f2f2", fontWeight: 600 }}
                        >
                          {p.name}
                        </p>
                        <p
                          className="text-xs"
                          style={{ color: "rgba(255,255,255,0.35)" }}
                        >
                          {p.isFree || p.priceUSD === 0
                            ? dict.product?.free || (isPt ? "GRÁTIS" : "FREE")
                            : formatPrice(p.priceUSD)}
                        </p>
                      </div>
                    </Link>
                  ))}
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="order-3 lg:col-start-1 lg:row-start-2 w-full max-w-full overflow-hidden">
            <div
              className="rounded-2xl p-4 lg:p-6 mb-6"
              style={{
                background: "#191919",
                border: "1px solid rgba(255,255,255,0.07)",
              }}
            >
              <div
                className="tebex-description prose prose-invert max-w-full overflow-hidden break-words"
                style={{
                  color: "rgba(255,255,255,0.65)",
                  fontSize: 15,
                  lineHeight: 1.75,
                }}
                dangerouslySetInnerHTML={{
                  __html: parseLocalizedDescription(product.description, lang),
                }}
              />
            </div>

            <ProductReviewsSection
              productId={product.id}
              productType="msfs"
              productName={product.name}
              reviews={reviews}
              loading={reviewsLoading}
              onReviewAdded={(saved) => setReviews((prev) => [saved, ...prev])}
              onReplyAdded={(reviewId, reply) =>
                setReviews((prev) =>
                  prev.map((r) =>
                    r.id === reviewId
                      ? { ...r, replies: [...(r.replies || []), reply] }
                      : r
                  )
                )
              }
              lang={lang}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
