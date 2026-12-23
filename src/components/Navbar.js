"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingCart, Menu, X, Globe, ChevronRight } from "lucide-react";
import { useState, useEffect } from "react";
import { getBasketData } from "@/lib/cart-client";
import { BASE_PATH } from "@/lib/base-path";
import ClerkUserWidget from "@/components/ClerkUserWidget";

export default function Navbar({ lang = "en", dict = {} }) {
  const navLinks = [
    { label: dict.home || "Home", href: `/${lang}` },
    { label: dict.flightSimulator || "Flight Simulator", href: `/${lang}/flight-simulator` },
    { label: dict.fivem || dict.products || "FiveM", href: `/${lang}/scripts` },
    { label: dict.forum || "Forum", href: `/${lang}/forum` },
    { label: dict.docs || "Docs", href: `/${lang}/docs` },
    { label: dict.support || "Support", href: `/${lang}/support` },
  ];
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [basketData, setBasketData] = useState(null);

  const refreshBasket = () => {
    getBasketData()
      .then((data) => setBasketData(data))
      .catch(() => {});
  };

  useEffect(() => {
    refreshBasket();
    window.addEventListener("cart-updated", refreshBasket);
    return () => {
      window.removeEventListener("cart-updated", refreshBasket);
    };
  }, []);

  const switchLanguage = (targetLang) => {
    document.cookie = `NEXT_LOCALE=${targetLang}; path=/; max-age=31536000; SameSite=Lax`;
    const p = window.location.pathname;
    const rel = BASE_PATH && p.startsWith(BASE_PATH) ? p.slice(BASE_PATH.length) : p;
    const replaced = rel.replace(/^\/(en|pt-br)(\/|$)/i, `/${targetLang}$2`);
    const nextPath = replaced === rel ? `/${targetLang}/` : replaced;
    window.location.href = `${BASE_PATH}${nextPath}${window.location.search}${window.location.hash}`;
  };

  const packagesCount = basketData?.packages?.length || 0;
  const isDocs = pathname?.includes("/docs");
  const isFivemSection = Boolean(
    pathname &&
      (pathname.includes("/scripts") ||
        pathname.includes("/products") ||
        pathname.includes("/cart") ||
        pathname.includes("/success"))
  );
  const showCartIcon = isFivemSection || packagesCount > 0;

  return (
    <nav
      style={{ fontFamily: "'Inter', sans-serif" }}
      className={`absolute top-0 left-0 right-0 z-50 items-center justify-between px-6 py-3 ${isDocs ? "hidden lg:flex" : "flex"}`}
    >
      <div className="absolute inset-0" style={{ background: "transparent" }} />

      <div className="relative flex items-center justify-between w-full max-w-[1200px] mx-auto">
        {/* Logo (Left) */}
        <div className="flex justify-start shrink-0 lg:w-[160px]">
          <Link href={`/${lang}`} className="flex items-center shrink-0">
            <img
              src="/na-studios.svg"
              alt="New Age Studios"
              className="h-10 md:h-12 object-contain"
              style={{ filter: "brightness(0) invert(1)" }}
            />
          </Link>
        </div>

        {/* Desktop links (Center) */}
        <div className="hidden md:flex items-center justify-center gap-0.5 lg:gap-1.5 flex-1 px-2">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              target={link.href.startsWith("http") ? "_blank" : undefined}
              rel={link.href.startsWith("http") ? "noopener noreferrer" : undefined}
              className="whitespace-nowrap text-sm lg:text-[15px] px-2.5 lg:px-3.5 py-2 rounded-xl transition-all hover:bg-white/10"
              style={{
                color:
                  pathname?.startsWith(link.href) &&
                  link.href !== `/${lang}` &&
                  link.href !== "/" &&
                  !link.href.startsWith("http")
                    ? "#ffffff"
                    : "rgba(255,255,255,0.85)",
                fontWeight: 600,
                letterSpacing: "0.01em",
              }}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Right side: Language + Cart (FiveM / non-empty) + Global Account */}
        <div className="hidden md:flex items-center justify-end gap-2.5 shrink-0 relative">
          {/* Language Switcher */}
          <div className="relative group">
            <button
              className="flex items-center gap-1.5 p-2 rounded-xl text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              title="Switch Language"
            >
              <Globe size={17} />
              <span className="text-xs font-semibold uppercase">
                {lang === "pt-br" ? "PT" : "EN"}
              </span>
            </button>
            <div
              className="absolute top-full right-0 mt-2 w-32 rounded-xl shadow-2xl py-2 flex flex-col opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all"
              style={{
                background: "#1f1f1f",
                border: "1px solid rgba(255,255,255,0.1)",
              }}
            >
              <button
                onClick={() => switchLanguage("en")}
                className="flex items-center gap-2 px-4 py-2 text-sm text-left hover:bg-white/10 cursor-pointer"
                style={{ color: lang === "en" ? "#f97316" : "#fff" }}
              >
                English
              </button>
              <button
                onClick={() => switchLanguage("pt-br")}
                className="flex items-center gap-2 px-4 py-2 text-sm text-left hover:bg-white/10 cursor-pointer"
                style={{ color: lang === "pt-br" ? "#f97316" : "#fff" }}
              >
                Português
              </button>
            </div>
          </div>

          {/* Cart Button (shown on FiveM section or whenever items are in cart) */}
          {showCartIcon && (
            <Link
              href={`/${lang}/cart`}
              title={dict.cart || (lang === "pt-br" ? "Carrinho FiveM" : "FiveM Cart")}
              className="relative flex items-center justify-center w-9 h-9 rounded-xl transition-colors hover:bg-white/15 shrink-0"
              style={{
                background: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(255,255,255,0.1)",
                color: "#ffffff",
              }}
            >
              <ShoppingCart size={16} />
              {packagesCount > 0 && (
                <div
                  className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-orange-500 text-white flex items-center justify-center"
                  style={{ fontSize: 10, fontWeight: 800 }}
                >
                  {packagesCount}
                </div>
              )}
            </Link>
          )}

          {/* Global Clerk Account Widget */}
          <ClerkUserWidget lang={lang} compact={true} />
        </div>

        {/* Mobile hamburger */}
        <button
          className="md:hidden ml-auto relative z-10 text-white"
          onClick={() => setMobileOpen((v) => !v)}
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile menu */}
      <div
        className={`absolute top-full left-0 right-0 flex flex-col py-6 px-4 gap-2 transition-all duration-300 origin-top shadow-2xl overflow-hidden rounded-b-3xl ${
          mobileOpen
            ? "opacity-100 scale-y-100 pointer-events-auto"
            : "opacity-0 scale-y-95 pointer-events-none"
        }`}
        style={{
          background: "rgba(14,14,14,0.98)",
          backdropFilter: "blur(20px)",
          borderBottom: "1px solid rgba(255,255,255,0.05)",
        }}
      >
        {navLinks.map((link) => {
          const isActive =
            pathname === link.href ||
            (link.href !== `/${lang}` && pathname.startsWith(link.href));
          return (
            <Link
              key={link.href}
              href={link.href}
              target={link.href.startsWith("http") ? "_blank" : undefined}
              rel={link.href.startsWith("http") ? "noopener noreferrer" : undefined}
              onClick={() => setMobileOpen(false)}
              className={`group flex items-center justify-between px-5 py-3.5 rounded-2xl transition-all duration-300 ${
                isActive
                  ? "bg-[#ff5100]/10 border border-[#ff5100]/20"
                  : "bg-transparent border border-transparent hover:bg-white/5"
              }`}
            >
              <span
                className={`text-[15px] transition-colors ${
                  isActive
                    ? "text-[#ff5100] font-bold"
                    : "text-white/70 font-medium group-hover:text-white"
                }`}
              >
                {link.label}
              </span>
              <ChevronRight
                size={16}
                className={`transition-transform duration-300 ${
                  isActive
                    ? "text-[#ff5100]"
                    : "text-white/20 group-hover:text-white/60 group-hover:translate-x-1"
                }`}
              />
            </Link>
          );
        })}

        {/* Mobile bottom actions */}
        <div className="flex flex-col gap-3 mt-4 pt-4 border-t border-white/10">
          <div className="flex items-center justify-between gap-2 px-1">
            <ClerkUserWidget lang={lang} />
            {showCartIcon && (
              <Link
                href={`/${lang}/cart`}
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-white"
                style={{
                  background: "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(255,255,255,0.1)",
                }}
              >
                <ShoppingCart size={15} />
                <span>{dict.cart || (lang === "pt-br" ? "Carrinho" : "Cart")}</span>
                {packagesCount > 0 && (
                  <span className="w-5 h-5 rounded-full bg-orange-500 text-white flex items-center justify-center text-[10px] font-bold">
                    {packagesCount}
                  </span>
                )}
              </Link>
            )}
          </div>

          {/* Language Switcher */}
          <div className="flex gap-2">
            <button
              onClick={() => switchLanguage("en")}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all ${
                lang === "en"
                  ? "bg-orange-500/20 text-orange-500 border border-orange-500/30"
                  : "bg-white/5 text-white/50 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Globe size={16} /> EN
            </button>
            <button
              onClick={() => switchLanguage("pt-br")}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all ${
                lang === "pt-br"
                  ? "bg-orange-500/20 text-orange-500 border border-orange-500/30"
                  : "bg-white/5 text-white/50 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Globe size={16} /> PT-BR
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
