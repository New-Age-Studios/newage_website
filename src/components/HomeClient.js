"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  CloudDownload,
  Heart,
  ShieldCheck,
  Smile,
  Flame,
  ArrowRight,
  Plane,
  Gamepad2,
  Download,
  MessageSquareCode,
  Pin,
} from "lucide-react";
import { getPackages } from "@/lib/tebex";
import { getMsfsProducts, getForumPosts } from "@/lib/store";
import { useCurrency } from "@/components/CurrencyProvider";

export default function HomeClient({
  lang = "en",
  dict = {},
  initialProducts = [],
  initialMsfsProducts = [],
  initialForumPosts = [],
}) {
  const isPt = lang === "pt-br";
  const { formatPrice } = useCurrency();
  const [products, setProducts] = useState(initialProducts);
  const [msfsProducts, setMsfsProducts] = useState(initialMsfsProducts);
  const [forumPosts, setForumPosts] = useState(initialForumPosts);

  useEffect(() => {
    getPackages()
      .then((pkgs) => {
        if (Array.isArray(pkgs) && pkgs.length > 0) setProducts(pkgs);
      })
      .catch(() => {});

    getMsfsProducts()
      .then((items) => {
        if (Array.isArray(items)) setMsfsProducts(items);
      })
      .catch(() => {});

    getForumPosts()
      .then((posts) => {
        if (Array.isArray(posts)) setForumPosts(posts);
      })
      .catch(() => {});
  }, []);

  const targetNames = [
    "los santos river",
    "vinewood pawn shop",
    "cayo perico fuel station",
  ];
  let bestSellers = products.filter((p) =>
    targetNames.some((t) => p.name.toLowerCase().includes(t))
  );
  if (bestSellers.length < 3) {
    bestSellers = [
      ...bestSellers,
      ...products.filter((p) => !bestSellers.find((b) => b.id === p.id)),
    ].slice(0, 3);
  }

  const featuredMsfs = msfsProducts.slice(0, 3);
  const recentPosts = forumPosts.slice(0, 2);

  return (
    <div
      style={{
        fontFamily: "'Inter', sans-serif",
        background: "#141414",
        minHeight: "100vh",
      }}
    >
      {/* Hero */}
      <section className="relative flex items-center min-h-[90vh] overflow-hidden pt-16">
        <div
          className="absolute inset-0 w-full h-full"
          style={{
            backgroundImage: "url('/background.png')",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />

        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to right, rgba(20,20,20,0.95) 0%, rgba(20,20,20,0.65) 45%, rgba(20,20,20,0.15) 100%), linear-gradient(to bottom, rgba(20,20,20,0) 60%, rgba(20,20,20,1) 100%)",
          }}
        />

        <div className="relative z-10 container mx-auto max-w-[1200px] px-6 lg:px-12 py-20 flex flex-col items-start">
          <div
            className="inline-flex items-center justify-center px-4 py-2 rounded-full mb-6"
            style={{
              background: "rgba(249,115,22,0.2)",
              border: "1px solid rgba(249,115,22,0.3)",
            }}
          >
            <span
              style={{
                color: "#f97316",
                fontSize: 11,
                fontWeight: 800,
                letterSpacing: "0.1em",
                lineHeight: 1,
                paddingTop: "1px",
              }}
            >
              {dict.home.badge}
            </span>
          </div>

          <h1
            className="text-white leading-[1.05] tracking-tight mb-6 max-w-2xl"
            style={{
              fontSize: "clamp(3rem, 5.5vw, 4.75rem)",
              fontWeight: 900,
              fontFamily: "'Barlow', sans-serif",
            }}
          >
            {dict.home.title_part1} <br /> {dict.home.title_part2}{" "}
            <span style={{ color: "#f97316" }}>{dict.home.title_highlight}</span>
          </h1>

          <p
            className="mb-10 max-w-xl"
            style={{
              color: "rgba(255,255,255,0.75)",
              fontSize: 18,
              lineHeight: 1.6,
            }}
          >
            {dict.home.subtitle}
          </p>

          <div className="flex items-center gap-4 flex-wrap">
            <Link
              href={`/${lang}/flight-simulator`}
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl text-sm text-white font-bold transition-all hover:brightness-110 active:scale-95"
              style={{
                background: "#f97316",
                boxShadow: "0 4px 24px rgba(249,115,22,0.3)",
              }}
            >
              <Plane size={18} />
              {dict.home.explore_msfs_btn || "FLIGHT SIMULATOR"}
              <ArrowRight size={17} />
            </Link>

            <Link
              href={`/${lang}/scripts`}
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl text-sm text-white font-bold transition-all hover:bg-white/15 active:scale-95"
              style={{
                background: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(255,255,255,0.18)",
              }}
            >
              <Gamepad2 size={18} className="text-[#f97316]" />
              {dict.home.explore_btn}
              <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>

      {/* Studio Pillars / Features */}
      <section id="features" className="py-16" style={{ background: "#141414" }}>
        <div className="container max-w-[1200px] mx-auto px-6 lg:px-12">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-6">
            <div className="flex items-start gap-4">
              <div style={{ color: "#f97316", flexShrink: 0 }}>
                <CloudDownload size={40} strokeWidth={1.5} />
              </div>
              <div>
                <p
                  className="text-base md:text-lg mb-1"
                  style={{
                    color: "#f2f2f2",
                    fontWeight: 700,
                    letterSpacing: "-0.01em",
                  }}
                >
                  {dict.home.features.instant_title}
                </p>
                <p
                  className="text-sm leading-relaxed"
                  style={{ color: "rgba(255,255,255,0.45)" }}
                >
                  {dict.home.features.instant_desc}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div style={{ color: "#f97316", flexShrink: 0 }}>
                <Heart size={40} strokeWidth={1.5} />
              </div>
              <div>
                <p
                  className="text-base md:text-lg mb-1"
                  style={{
                    color: "#f2f2f2",
                    fontWeight: 700,
                    letterSpacing: "-0.01em",
                  }}
                >
                  {dict.home.features.updates_title}
                </p>
                <p
                  className="text-sm leading-relaxed"
                  style={{ color: "rgba(255,255,255,0.45)" }}
                >
                  {dict.home.features.updates_desc}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div style={{ color: "#f97316", flexShrink: 0 }}>
                <ShieldCheck size={40} strokeWidth={1.5} />
              </div>
              <div>
                <p
                  className="text-base md:text-lg mb-1"
                  style={{
                    color: "#f2f2f2",
                    fontWeight: 700,
                    letterSpacing: "-0.01em",
                  }}
                >
                  {dict.home.features.secure_title}
                </p>
                <p
                  className="text-sm leading-relaxed"
                  style={{ color: "rgba(255,255,255,0.45)" }}
                >
                  {dict.home.features.secure_desc}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div style={{ color: "#f97316", flexShrink: 0 }}>
                <Smile size={40} strokeWidth={1.5} />
              </div>
              <div>
                <p
                  className="text-base md:text-lg mb-1"
                  style={{
                    color: "#f2f2f2",
                    fontWeight: 700,
                    letterSpacing: "-0.01em",
                  }}
                >
                  {dict.home.features.setup_title}
                </p>
                <p
                  className="text-sm leading-relaxed"
                  style={{ color: "rgba(255,255,255,0.45)" }}
                >
                  {dict.home.features.setup_desc}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Two Core Universes */}
      <section className="py-10" style={{ background: "#141414" }}>
        <div className="container max-w-[1200px] mx-auto px-6 lg:px-12">
          <div className="grid md:grid-cols-2 gap-6">
            <Link
              href={`/${lang}/flight-simulator`}
              className="group relative rounded-2xl overflow-hidden p-8 flex flex-col justify-between min-h-[260px] transition-transform duration-300 hover:-translate-y-1"
              style={{
                background: "#191919",
                border: "1px solid rgba(249,115,22,0.22)",
              }}
            >
              <div
                className="absolute inset-0 bg-cover bg-center opacity-25 group-hover:scale-105 transition-transform duration-500"
                style={{
                  backgroundImage:
                    "url('https://images.unsplash.com/photo-1540339832862-474599807836?w=1200&auto=format&fit=crop&q=80')",
                }}
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(135deg, rgba(20,20,20,0.95) 0%, rgba(25,25,25,0.75) 100%)",
                }}
              />

              <div className="relative z-10">
                <span
                  className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full mb-4"
                  style={{
                    background: "rgba(249,115,22,0.18)",
                    color: "#f97316",
                    border: "1px solid rgba(249,115,22,0.35)",
                  }}
                >
                  <Plane size={12} />
                  Microsoft Flight Simulator
                </span>
                <h3
                  className="text-2xl sm:text-3xl font-extrabold text-white mb-2"
                  style={{ fontFamily: "'Barlow', sans-serif" }}
                >
                  {isPt
                    ? "Cenários, Aeroportos & Addons MSFS"
                    : "MSFS Sceneries, Airports & Addons"}
                </h3>
                <p className="text-sm text-white/60 max-w-md leading-relaxed">
                  {isPt
                    ? "Produtos oficiais disponíveis no Marketplace dentro do simulador e lançamentos gratuitos exclusivos para membros do nosso Discord."
                    : "Official products available on the in-sim Marketplace alongside free community releases for our Discord members."}
                </p>
              </div>

              <div className="relative z-10 mt-6 inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#f97316]">
                <span>
                  {isPt ? "Acessar Catálogo MSFS" : "Browse MSFS Catalog"}
                </span>
                <ArrowRight
                  size={15}
                  className="group-hover:translate-x-1 transition-transform"
                />
              </div>
            </Link>

            <Link
              href={`/${lang}/scripts`}
              className="group relative rounded-2xl overflow-hidden p-8 flex flex-col justify-between min-h-[260px] transition-transform duration-300 hover:-translate-y-1"
              style={{
                background: "#191919",
                border: "1px solid rgba(255,255,255,0.09)",
              }}
            >
              <div
                className="absolute inset-0 bg-cover bg-center opacity-25 group-hover:scale-105 transition-transform duration-500"
                style={{
                  backgroundImage: "url('/images/maps/lsriver.png')",
                }}
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(135deg, rgba(20,20,20,0.95) 0%, rgba(25,25,25,0.75) 100%)",
                }}
              />

              <div className="relative z-10">
                <span
                  className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full mb-4"
                  style={{
                    background: "rgba(255,255,255,0.08)",
                    color: "#ffffff",
                    border: "1px solid rgba(255,255,255,0.16)",
                  }}
                >
                  <Gamepad2 size={12} className="text-[#f97316]" />
                  FiveM Roleplay
                </span>
                <h3
                  className="text-2xl sm:text-3xl font-extrabold text-white mb-2"
                  style={{ fontFamily: "'Barlow', sans-serif" }}
                >
                  {isPt
                    ? "Mapas Customizados & Scripts FiveM"
                    : "Custom Maps & FiveM Scripts"}
                </h3>
                <p className="text-sm text-white/60 max-w-md leading-relaxed">
                  {isPt
                    ? "Mapas imersivos, assinaturas com teste grátis e scripts otimizados com entrega imediata via Tebex no seu Cfx.re Portal."
                    : "Immersive maps, free-trial subscriptions, and optimized scripts with instant Tebex delivery to your Cfx.re Portal."}
                </p>
              </div>

              <div className="relative z-10 mt-6 inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#f97316]">
                <span>
                  {isPt ? "Acessar Catálogo FiveM" : "Browse FiveM Catalog"}
                </span>
                <ArrowRight
                  size={15}
                  className="group-hover:translate-x-1 transition-transform"
                />
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Flight Simulator Featured Section */}
      {featuredMsfs.length > 0 && (
        <section className="py-16" style={{ background: "#141414" }}>
          <div className="container max-w-[1200px] mx-auto px-6 lg:px-12">
            <div className="flex items-center justify-between gap-4 mb-8">
              <div
                className="flex items-center gap-2"
                style={{ color: "rgba(255,255,255,0.75)" }}
              >
                <Plane size={20} className="text-[#f97316]" />
                <h2 className="text-xl font-bold">
                  {dict.home.msfs_featured ||
                    (isPt
                      ? "Destaques Flight Simulator"
                      : "Flight Simulator Highlights")}
                </h2>
              </div>

              <Link
                href={`/${lang}/flight-simulator`}
                className="text-xs font-bold text-[#f97316] hover:underline flex items-center gap-1"
              >
                {dict.home.view_all} <ArrowRight size={14} />
              </Link>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredMsfs.map((product) => {
                const showMarketplaceBadge =
                  product.hasMarketplaceTag || !product.isFree;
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
                      <img
                        src={product.image}
                        alt={product.name}
                        className="absolute inset-0 z-0 w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-3 left-3 z-20 flex items-center gap-2">
                        {showMarketplaceBadge ? (
                          <span
                            className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full backdrop-blur-md"
                            style={{
                              background: "rgba(249,115,22,0.22)",
                              color: "#ff9b50",
                              border: "1px solid rgba(249,115,22,0.4)",
                            }}
                          >
                            <Plane size={11} />
                            Marketplace MSFS
                          </span>
                        ) : (
                          <span
                            className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full backdrop-blur-md"
                            style={{
                              background: "rgba(34,197,94,0.2)",
                              color: "#4ade80",
                              border: "1px solid rgba(34,197,94,0.35)",
                            }}
                          >
                            <Download size={11} />
                            {isPt ? "Download Grátis" : "Freeware"}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="p-5 flex items-center justify-between gap-3 relative z-20 bg-[#191919] -mt-[2px] rounded-b-2xl">
                      <div className="min-w-0">
                        <p
                          className="text-base truncate"
                          style={{ color: "#f2f2f2", fontWeight: 700 }}
                        >
                          {product.name}
                        </p>
                        <p className="text-xs text-white/40 mt-0.5">
                          {product.simulatorVersion ||
                            "Microsoft Flight Simulator"}
                        </p>
                      </div>
                      <span
                        className="text-sm font-bold shrink-0"
                        style={{
                          color: product.isFree ? "#4ade80" : "#f97316",
                        }}
                      >
                        {product.isFree || product.priceUSD === 0
                          ? dict.home.free
                          : formatPrice(product.priceUSD)}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* FiveM Best Sellers */}
      <section className="py-16" style={{ background: "#141414" }}>
        <div className="container max-w-[1200px] mx-auto px-6 lg:px-12">
          <div className="flex items-center justify-between gap-4 mb-8">
            <div
              className="flex items-center gap-2"
              style={{ color: "rgba(255,255,255,0.75)" }}
            >
              <Flame size={20} className="text-[#f97316]" />
              <h2 className="text-xl font-bold">{dict.home.best_sellers}</h2>
            </div>

            <Link
              href={`/${lang}/scripts`}
              className="text-xs font-bold text-[#f97316] hover:underline flex items-center gap-1"
            >
              {dict.home.view_all} <ArrowRight size={14} />
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {bestSellers.map((product) => (
              <Link
                key={product.id}
                href={`/${lang}/scripts/view/?id=${encodeURIComponent(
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
                  <img
                    src={product.image}
                    alt={product.name}
                    className="absolute inset-0 z-0 w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-500"
                  />
                </div>

                <div className="p-5 flex flex-col gap-3 relative z-20 bg-[#191919] -mt-[2px] rounded-b-2xl">
                  <div>
                    <p
                      className="text-lg mb-1"
                      style={{ color: "#f2f2f2", fontWeight: 700 }}
                    >
                      {product.name}
                    </p>
                    <p
                      className="text-sm font-medium"
                      style={{ color: "rgba(255,255,255,0.5)" }}
                    >
                      {product.total_price === 0
                        ? dict.home.free
                        : formatPrice(product.total_price)}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Latest from Development Forum */}
      {recentPosts.length > 0 && (
        <section className="py-16" style={{ background: "#141414" }}>
          <div className="container max-w-[1200px] mx-auto px-6 lg:px-12">
            <div className="flex items-center justify-between gap-4 mb-8">
              <div
                className="flex items-center gap-2"
                style={{ color: "rgba(255,255,255,0.75)" }}
              >
                <MessageSquareCode size={20} className="text-[#f97316]" />
                <h2 className="text-xl font-bold">
                  {isPt
                    ? "Fórum de Desenvolvimento"
                    : "Development Forum Updates"}
                </h2>
              </div>

              <Link
                href={`/${lang}/forum`}
                className="text-xs font-bold text-[#f97316] hover:underline flex items-center gap-1"
              >
                {isPt ? "Acessar Fórum" : "Visit Forum"}{" "}
                <ArrowRight size={14} />
              </Link>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {recentPosts.map((post) => (
                <Link
                  key={post.id}
                  href={`/${lang}/forum`}
                  className="rounded-2xl p-6 transition-transform duration-200 hover:-translate-y-1 flex flex-col justify-between"
                  style={{
                    background: "#191919",
                    border: "1px solid rgba(255,255,255,0.07)",
                  }}
                >
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      {post.pinned && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-400">
                          <Pin size={10} />
                          {isPt ? "Fixado" : "Pinned"}
                        </span>
                      )}
                      <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-white/10 text-white/80">
                        {post.game}
                      </span>
                      <span className="text-[10px] text-white/40">
                        {post.tag}
                      </span>
                    </div>
                    <h3
                      className="text-lg font-extrabold text-white mb-2"
                      style={{ fontFamily: "'Barlow', sans-serif" }}
                    >
                      {post.title}
                    </h3>
                  </div>

                  <div className="flex items-center justify-between text-xs text-white/40 mt-4 pt-3 border-t border-white/5">
                    <span>{post.authorName || "New Age Studios"}</span>
                    <span className="text-[#f97316] font-bold flex items-center gap-1">
                      {isPt ? "Ler publicação" : "Read post"}{" "}
                      <ArrowRight size={12} />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
