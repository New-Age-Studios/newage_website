import { getPackages } from "@/lib/tebex";
import { getDictionary } from "@/dictionaries";
import FivemProductDetailClient from "@/components/FivemProductDetailClient";

export const dynamicParams = false;

export async function generateStaticParams() {
  try {
    const products = await getPackages();
    if (Array.isArray(products) && products.length > 0) {
      return products.map((p) => ({ id: p.id.toString() }));
    }
  } catch (err) {
    console.error("generateStaticParams (products/[id]) fallback:", err);
  }
  return [{ id: "unavailable" }];
}

export default async function ProductPage({ params }) {
  const { id, lang } = await params;
  const products = await getPackages().catch(() => []);
  const product =
    products.find((pkg) => pkg.id.toString() === id.toString()) || null;
  const dict = await getDictionary(lang);

  return (
    <FivemProductDetailClient
      productId={id}
      initialProduct={product}
      initialProducts={products}
      lang={lang}
      dict={dict}
    />
  );
}
