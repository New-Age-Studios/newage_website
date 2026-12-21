"use client";

import { createContext, useContext, useState, useEffect, useCallback } from "react";
import {
  FALLBACK_RATES,
  getExchangeRates,
  formatCurrency,
  currencies,
} from "@/lib/currency";

const CurrencyContext = createContext({
  currencyCode: "USD",
  setCurrencyCode: () => {},
  rates: FALLBACK_RATES,
  formatPrice: (amountUSD) => formatCurrency(amountUSD, "USD", FALLBACK_RATES),
});

function readCookie(name) {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

function detectInitialCurrency() {
  if (typeof window === "undefined") return "USD";
  try {
    const fromStorage = localStorage.getItem("NEXT_CURRENCY");
    if (fromStorage && currencies.some((c) => c.code === fromStorage)) {
      return fromStorage;
    }
  } catch {}
  const fromCookie = readCookie("NEXT_CURRENCY");
  if (fromCookie && currencies.some((c) => c.code === fromCookie)) {
    return fromCookie;
  }
  const navLang = (navigator.language || "").toLowerCase();
  if (navLang.startsWith("pt-br") || navLang === "pt") return "BRL";
  return "USD";
}

export function CurrencyProvider({ children }) {
  const [currencyCode, setCurrencyState] = useState("USD");
  const [rates, setRates] = useState(FALLBACK_RATES);

  useEffect(() => {
    const initial = detectInitialCurrency();
    setCurrencyState(initial);

    getExchangeRates()
      .then((fetched) => {
        if (fetched) setRates(fetched);
      })
      .catch(() => {});
  }, []);

  const setCurrencyCode = useCallback((code) => {
    if (!currencies.some((c) => c.code === code)) return;
    setCurrencyState(code);
    try {
      localStorage.setItem("NEXT_CURRENCY", code);
    } catch {}
    if (typeof document !== "undefined") {
      document.cookie = `NEXT_CURRENCY=${code}; path=/; max-age=31536000; SameSite=Lax`;
    }
  }, []);

  const formatPrice = useCallback(
    (amountUSD) => formatCurrency(amountUSD, currencyCode, rates),
    [currencyCode, rates]
  );

  return (
    <CurrencyContext.Provider
      value={{ currencyCode, setCurrencyCode, rates, formatPrice }}
    >
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  return useContext(CurrencyContext);
}
