"use client";

import { TEBEX_BASE_URL } from "@/lib/tebex";
import { BASE_PATH } from "@/lib/base-path";

const BASKET_KEY = "tebex_basket_ident";

function readCookie(name) {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

function writeCookie(name, value, maxAgeSeconds = 60 * 60 * 24 * 7) {
  if (typeof document === "undefined") return;
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAgeSeconds}; SameSite=Lax`;
}

function deleteCookie(name) {
  if (typeof document === "undefined") return;
  document.cookie = `${name}=; path=/; max-age=0; SameSite=Lax`;
}

export function getStoredBasketIdent() {
  if (typeof window === "undefined") return null;
  const fromCookie = readCookie(BASKET_KEY);
  if (fromCookie) return fromCookie;
  try {
    return localStorage.getItem(BASKET_KEY);
  } catch {
    return null;
  }
}

function saveBasketIdent(ident) {
  if (typeof window === "undefined") return;
  writeCookie(BASKET_KEY, ident, 60 * 60 * 24 * 7);
  try {
    localStorage.setItem(BASKET_KEY, ident);
  } catch {}
}

function clearBasketIdent() {
  if (typeof window === "undefined") return;
  deleteCookie(BASKET_KEY);
  try {
    localStorage.removeItem(BASKET_KEY);
  } catch {}
}

function detectCurrentLang(fallback = "en") {
  if (typeof window === "undefined") return fallback;
  const p = window.location.pathname;
  const rel = BASE_PATH && p.startsWith(BASE_PATH) ? p.slice(BASE_PATH.length) : p;
  if (rel === "/pt-br" || rel.startsWith("/pt-br/")) return "pt-br";
  if (rel === "/en" || rel.startsWith("/en/")) return "en";
  return fallback;
}

function buildAbsoluteUrl(relativePath) {
  if (typeof window === "undefined") return relativePath;
  const clean = relativePath.startsWith("/") ? relativePath : `/${relativePath}`;
  const prefixed =
    BASE_PATH && !clean.startsWith(`${BASE_PATH}/`) && clean !== BASE_PATH
      ? `${BASE_PATH}${clean}`
      : clean;
  return `${window.location.origin}${prefixed}`;
}

async function getOrCreateBasket(lang) {
  const existingIdent = getStoredBasketIdent();

  if (existingIdent) {
    try {
      const res = await fetch(`${TEBEX_BASE_URL}/baskets/${existingIdent}`, {
        cache: "no-store",
      });
      if (res.ok) {
        return existingIdent;
      }
    } catch {}
  }

  const activeLang = lang || detectCurrentLang("en");
  const completeUrl = buildAbsoluteUrl(`/${activeLang}/success/`);
  const cancelUrl = buildAbsoluteUrl(`/${activeLang}/scripts/`);

  const res = await fetch(`${TEBEX_BASE_URL}/baskets`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      complete_url: completeUrl,
      cancel_url: cancelUrl,
      complete_auto_redirect: true,
    }),
  });

  if (!res.ok) {
    throw new Error("Failed to create basket on Tebex");
  }

  const json = await res.json();
  const newIdent = json.data.ident;
  saveBasketIdent(newIdent);
  return newIdent;
}

export async function getBasketData() {
  const ident = getStoredBasketIdent();
  if (!ident) return null;

  try {
    const res = await fetch(`${TEBEX_BASE_URL}/baskets/${ident}`, {
      cache: "no-store",
    });
    if (res.ok) {
      const json = await res.json();
      return json.data;
    }
  } catch (err) {
    console.error("Failed to fetch Tebex basket:", err);
  }
  return null;
}

export async function getLoginState() {
  const data = await getBasketData();
  return data?.username || null;
}

export async function getAvailableAuthMethods(returnPath = "/") {
  const fullReturnUrl = buildAbsoluteUrl(returnPath);
  const basketIdent = await getOrCreateBasket();

  const authRes = await fetch(
    `${TEBEX_BASE_URL}/baskets/${basketIdent}/auth?returnUrl=${encodeURIComponent(fullReturnUrl)}`,
    { cache: "no-store" }
  );
  if (authRes.ok) {
    return await authRes.json();
  }
  return [];
}

export async function logout() {
  clearBasketIdent();
}

export async function initiateLogin(returnPath, providerName = "FiveM") {
  const fullReturnUrl = buildAbsoluteUrl(returnPath || "/");
  const basketIdent = await getOrCreateBasket();

  const authRes = await fetch(
    `${TEBEX_BASE_URL}/baskets/${basketIdent}/auth?returnUrl=${encodeURIComponent(fullReturnUrl)}`,
    { cache: "no-store" }
  );

  if (authRes.ok) {
    const authJson = await authRes.json();
    const targetProvider =
      authJson.find((p) => p.name === providerName) || authJson[0];
    const authUrl = targetProvider?.url;
    if (authUrl && typeof window !== "undefined") {
      window.location.href = authUrl;
      return;
    }
  }
  throw new Error(`Failed to load Tebex login screen for ${providerName}.`);
}

export async function addToCart(input) {
  const isFormData = typeof FormData !== "undefined" && input instanceof FormData;
  const packageId = isFormData ? input.get("packageId") : input.packageId;
  const returnPath = isFormData ? input.get("returnPath") : input.returnPath;
  const lang = isFormData ? detectCurrentLang("en") : input.lang || detectCurrentLang("en");

  const fullReturnUrl = buildAbsoluteUrl(returnPath || `/${lang}/scripts/`);
  const basketIdent = await getOrCreateBasket(lang);

  const res = await fetch(
    `https://headless.tebex.io/api/baskets/${basketIdent}/packages`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        package_id: parseInt(packageId, 10),
        quantity: 1,
        type: "single",
      }),
    }
  );

  const json = await res.json();

  if (!res.ok) {
    if (
      json.status === 422 &&
      json.detail &&
      json.detail.includes("User must login")
    ) {
      const authRes = await fetch(
        `${TEBEX_BASE_URL}/baskets/${basketIdent}/auth?returnUrl=${encodeURIComponent(fullReturnUrl)}`,
        { cache: "no-store" }
      );
      if (authRes.ok) {
        const authJson = await authRes.json();
        const authUrl = authJson[0]?.url;
        if (authUrl) return { error: "login_required", authUrl };
      }
      throw new Error("Failed to load Tebex login screen.");
    }
    throw new Error(json.detail || "Error adding item to cart.");
  }

  return true;
}

export async function addSubscription(input) {
  const isFormData = typeof FormData !== "undefined" && input instanceof FormData;
  const packageId = isFormData ? input.get("packageId") : input.packageId;
  const lang = isFormData ? detectCurrentLang("en") : input.lang || detectCurrentLang("en");

  const basketIdent = await getOrCreateBasket(lang);

  const res = await fetch(
    `https://headless.tebex.io/api/baskets/${basketIdent}/packages`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        package_id: parseInt(packageId, 10),
        quantity: 1,
        type: "subscription",
      }),
    }
  );

  const json = await res.json();

  if (!res.ok) {
    if (
      json.status === 422 &&
      json.detail &&
      json.detail.includes("User must login")
    ) {
      const callbackUrl = buildAbsoluteUrl(
        `/${lang}/tebex-callback/?packageId=${encodeURIComponent(packageId)}&type=subscription`
      );
      const authRes = await fetch(
        `${TEBEX_BASE_URL}/baskets/${basketIdent}/auth?returnUrl=${encodeURIComponent(callbackUrl)}`,
        { cache: "no-store" }
      );
      if (authRes.ok) {
        const authJson = await authRes.json();
        const authUrl = authJson[0]?.url;
        if (authUrl) return { error: "login_required", authUrl };
      }
      throw new Error("Failed to load Tebex login screen.");
    }
    throw new Error(json.detail || "Error adding subscription to cart.");
  }

  return true;
}

export async function goToCheckout(lang) {
  const basketIdent = await getOrCreateBasket(lang);
  const checkoutRes = await fetch(`${TEBEX_BASE_URL}/baskets/${basketIdent}`, {
    cache: "no-store",
  });
  const checkoutJson = await checkoutRes.json();
  const checkoutUrl = checkoutJson.data?.links?.checkout;

  if (!checkoutUrl) throw new Error("Could not generate checkout link.");

  if (typeof window !== "undefined") {
    window.location.href = checkoutUrl;
  }
}

export async function removePackage(packageId) {
  const basketIdent = await getOrCreateBasket();

  const res = await fetch(
    `https://headless.tebex.io/api/baskets/${basketIdent}/packages/remove`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ package_id: parseInt(packageId, 10) }),
    }
  );

  if (!res.ok) {
    throw new Error("Error removing package from cart.");
  }
}

export async function applyCoupon(couponCode) {
  const basketIdent = await getOrCreateBasket();

  const res = await fetch(`${TEBEX_BASE_URL}/baskets/${basketIdent}/coupons`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ coupon_code: couponCode }),
  });

  if (!res.ok) {
    const json = await res.json().catch(() => ({}));
    throw new Error(json.detail || "Invalid coupon code.");
  }
}

export async function removeCoupon(couponCode) {
  const basketIdent = await getOrCreateBasket();

  const res = await fetch(
    `${TEBEX_BASE_URL}/baskets/${basketIdent}/coupons/remove`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ coupon_code: couponCode }),
    }
  );

  if (!res.ok) {
    throw new Error("Error removing coupon.");
  }
}

export async function completeAuthCallback({ packageId, type = "single" }) {
  const basketIdent = getStoredBasketIdent();
  if (!basketIdent || !packageId) {
    return { ok: false, checkoutUrl: null };
  }

  const res = await fetch(
    `https://headless.tebex.io/api/baskets/${basketIdent}/packages`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        package_id: parseInt(packageId, 10),
        quantity: 1,
        type,
      }),
    }
  );

  if (!res.ok) {
    return { ok: false, checkoutUrl: null };
  }

  const checkoutRes = await fetch(`${TEBEX_BASE_URL}/baskets/${basketIdent}`, {
    cache: "no-store",
  });
  if (checkoutRes.ok) {
    const checkoutJson = await checkoutRes.json();
    return {
      ok: true,
      checkoutUrl: checkoutJson.data?.links?.checkout || null,
    };
  }

  return { ok: true, checkoutUrl: null };
}
