import { Suspense } from "react";
import { getPackages } from "@/lib/tebex";
import ProductFilter from "@/components/ProductFilter";
import FivemCfxCard from "@/components/FivemCfxCard";
import { getDictionary } from "@/dictionaries";

export default async function ScriptsPage({ params }) {
  const { lang } = await params;
  const dict = await getDictionary(lang);
  const products = await getPackages().catch(() => []);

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
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <h1
            style={{
              fontSize: "clamp(1.5rem, 3vw, 2rem)",
              fontWeight: 800,
              color: "#f2f2f2",
              fontFamily: "'Barlow', sans-serif",
            }}
          >
            {dict.navbar?.products || "Products"}
          </h1>
          <FivemCfxCard lang={lang} dict={dict.navbar} variant="bar" />
        </div>

        <Suspense
          fallback={
            <div className="py-20 text-center text-white/50">
              {lang === "pt-br"
                ? "Carregando produtos..."
                : "Loading products..."}
            </div>
          }
        >
          <ProductFilter products={products} dict={dict.product} lang={lang} />
        </Suspense>
      </div>
    </div>
  );
}
