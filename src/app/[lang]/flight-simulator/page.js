import { Suspense } from "react";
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
        <h1
          className="mb-8"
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
