import { Suspense } from "react";
import { Plane } from "lucide-react";
import { getInitialMsfsProducts } from "@/lib/store";
import MsfsProductFilter from "@/components/MsfsProductFilter";
import { getDictionary } from "@/dictionaries";

export const metadata = {
  title: "Flight Simulator | New Age Studios",
};

export default async function FlightSimulatorPage({ params }) {
  const { lang } = await params;
  const isPt = lang === "pt-br";
  const dict = await getDictionary(lang);
  const products = getInitialMsfsProducts();

  return (
    <div
      style={{
        fontFamily: "'Inter', sans-serif",
        background: "#141414",
        minHeight: "100vh",
        paddingTop: 80,
      }}
    >
      <div className="container mx-auto max-w-[1200px] px-6 lg:px-12 py-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full mb-3"
              style={{
                background: "rgba(249,115,22,0.12)",
                border: "1px solid rgba(249,115,22,0.25)",
              }}
            >
              <Plane size={13} className="text-[#f97316]" />
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#f97316]">
                Microsoft Flight Simulator
              </span>
            </div>
            <h1
              style={{
                fontSize: "clamp(1.75rem, 3vw, 2.25rem)",
                fontWeight: 800,
                color: "#f2f2f2",
                fontFamily: "'Barlow', sans-serif",
              }}
            >
              {isPt
                ? "Flight Simulator — Cenários & Addons"
                : "Flight Simulator — Scenery & Addons"}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-white/45 max-w-md">
            {isPt
              ? "Aeroportos, cenários e utilitários desenvolvidos pela New Age Studios disponíveis no Marketplace oficial do MSFS e downloads gratuitos para a comunidade."
              : "Airports, sceneries, and utilities crafted by New Age Studios available on the official MSFS Marketplace and free community downloads."}
          </p>
        </div>

        <Suspense
          fallback={
            <div className="py-20 text-center text-white/50">
              {isPt ? "Carregando produtos..." : "Loading products..."}
            </div>
          }
        >
          <MsfsProductFilter
            products={products}
            dict={dict.product}
            lang={lang}
          />
        </Suspense>
      </div>
    </div>
  );
}
