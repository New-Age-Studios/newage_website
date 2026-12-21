import { getInitialMsfsProducts } from "@/lib/store";
import { getDictionary } from "@/dictionaries";
import MsfsDetailClient from "@/components/MsfsDetailClient";

export const dynamicParams = false;

export function generateStaticParams() {
  const products = getInitialMsfsProducts();
  if (products.length > 0) {
    return products.map((p) => ({ id: p.id.toString() }));
  }
  return [{ id: "unavailable" }];
}

export default async function MsfsProductDetailPage({ params }) {
  const { id, lang } = await params;
  const products = getInitialMsfsProducts();
  const product =
    products.find((p) => p.id.toString() === id.toString()) || null;
  const dict = await getDictionary(lang);

  return (
    <MsfsDetailClient
      productId={id}
      initialProduct={product}
      initialProducts={products}
      lang={lang}
      dict={dict}
    />
  );
}
