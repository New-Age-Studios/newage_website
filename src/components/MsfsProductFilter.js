"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { Plane, Download } from "lucide-react";
import { getMsfsProducts } from "@/lib/store";
import { useCurrency } from "@/components/CurrencyProvider";

export default function MsfsProductFilter({
  products: initialProducts = [],
  dict = {},
  lang = "en",
}) {
  const isPt = lang === "pt-br";
  const { formatPrice } = useCurrency();
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const initialCategory = searchParams.get("category") || "All";
  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [products, setProducts] = useState(initialProducts);
  const [loading, setLoading] = useState(initialProducts.length === 0);

  useEffect(() => {
    const cat = searchParams.get("category");
    setActiveCategory(cat || "All");
  }, [searchParams]);

  useEffect(() => {
    getMsfsProducts()
      .then((items) => {
        if (Array.isArray(items)) setProducts(items);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleCategoryChange = (cat) => {
    setActiveCategory(cat);
    const basePath = pathname || `/${lang}/flight-simulator/`;
    router.push(
      cat === "All"
        ? basePath
        : `${basePath}?category=${encodeURIComponent(cat)}`,
      { scroll: false }
    );
  };

  const categories = [
    "All",
    ...Array.from(new Set(products.map((p) => p.category).filter(Boolean))),
  ];

  const filteredProducts =
    activeCategory === "All"
      ? products
      : products.filter((p) => p.category === activeCategory);

  return (
    <>
      <div className="flex flex-wrap gap-3 mb-8">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => handleCategoryChange(cat)}
            className="px-5 py-2 rounded-xl text-sm transition-all cursor-pointer"
            style={{
              fontWeight: 600,
              background:
                activeCategory === cat
                  ? "rgba(249,115,22,0.15)"
                  : "rgba(255,255,255,0.03)",
              color: activeCategory === cat ? "#f97316" : "rgba(255,255,255,0.5)",
              border: `1px solid ${
                activeCategory === cat
                  ? "rgba(249,115,22,0.3)"
                  : "rgba(255,255,255,0.05)"
              }`,
            }}
          >
            {cat === "All" ? (isPt ? "Todos" : "All") : cat}
          </button>
        ))}
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredProducts.map((product) => {
          const showMarketplaceBadge = product.hasMarketplaceTag || !product.isFree;
          return (
            <Link
              key={product.id}
              href={`/${lang}/flight-simulator/view/?id=${encodeURIComponent(
                product.id
              )}`}
              className="group block rounded-2xl overflow-hidden transition-transform duration-200 hover:-translate-y-1"
              style={{
                background: "#191919",
                border: "1px solid rgba(255,255,255,0.07)",
              }}
            >
              <div
                className="relative overflow-hidden transform-gpu z-10"
                style={{ aspectRatio: "16/9" }}
              >
                <div
                  className="absolute inset-0 z-10 pointer-events-none"
                  style={{
                    background:
                      "linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0) 100%)",
                  }}
                />
                <img
                  src={product.image}
                  alt={product.name}
                  className="absolute inset-0 z-0 w-full h-full object-cover opacity-70 group-hover:scale-105 transition-transform duration-500"
                />

                <div className="absolute top-3 left-3 right-3 z-20 flex items-center justify-between gap-2 flex-wrap">
                  {showMarketplaceBadge ? (
                    <span
                      className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full backdrop-blur-md"
                      style={{
                        background: "rgba(249, 115, 22, 0.22)",
                        color: "#ff9b50",
                        border: "1px solid rgba(249, 115, 22, 0.4)",
                      }}
                    >
                      <Plane size={11} />
                      Marketplace MSFS
                    </span>
                  ) : (
                    <span
                      className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full backdrop-blur-md"
                      style={{
                        background: "rgba(34, 197, 94, 0.2)",
                        color: "#4ade80",
                        border: "1px solid rgba(34, 197, 94, 0.35)",
                      }}
                    >
                      <Download size={11} />
                      {isPt ? "Download Grátis" : "Freeware"}
                    </span>
                  )}

                  {product.simulatorVersion && (
                    <span
                      className="text-[10px] font-bold px-2 py-0.5 rounded-full backdrop-blur-md"
                      style={{
                        background: "rgba(0,0,0,0.65)",
                        color: "rgba(255,255,255,0.75)",
                        border: "1px solid rgba(255,255,255,0.12)",
                      }}
                    >
                      {product.simulatorVersion}
                    </span>
                  )}
                </div>
              </div>

              <div className="p-4 flex items-center justify-between gap-3 relative z-20 bg-[#191919] -mt-[2px] rounded-b-2xl">
                <div className="min-w-0">
                  <p
                    className="text-sm truncate"
                    style={{ color: "#f2f2f2", fontWeight: 600 }}
                  >
                    {product.name}
                  </p>
                  <p className="text-xs text-white/40 mt-0.5">
                    {product.category || "MSFS"}
                  </p>
                </div>
                <span
                  className="text-sm px-2.5 py-1 rounded-md shrink-0"
                  style={
                    product.isFree
                      ? {
                          background: "rgba(34,197,94,0.12)",
                          color: "#4ade80",
                          fontWeight: 800,
                          border: "1px solid rgba(34,197,94,0.25)",
                        }
                      : {
                          background: "rgba(249,115,22,0.12)",
                          color: "#f97316",
                          fontWeight: 700,
                          border: "1px solid rgba(249,115,22,0.2)",
                        }
                  }
                >
                  {product.isFree || product.priceUSD === 0
                    ? dict.free || (isPt ? "GRÁTIS" : "FREE")
                    : formatPrice(product.priceUSD)}
                </span>
              </div>
            </Link>
          );
        })}

        {loading && filteredProducts.length === 0 && (
          <div
            className="col-span-full text-center py-20 text-sm"
            style={{ color: "rgba(255,255,255,0.4)" }}
          >
            {isPt ? "Carregando catálogo..." : "Loading catalog..."}
          </div>
        )}

        {!loading && filteredProducts.length === 0 && (
          <div
            className="col-span-full text-center py-20"
            style={{ color: "rgba(255,255,255,0.35)" }}
          >
            {isPt
              ? "Nenhum produto do Flight Simulator publicado ainda. Em breve novidades!"
              : "No Flight Simulator products published yet. Stay tuned!"}
          </div>
        )}
      </div>
    </>
  );
}
