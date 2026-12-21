import { getPackages } from "@/lib/tebex";
import { getDictionary } from "@/dictionaries";
import FivemViewWrapper from "@/components/FivemViewWrapper";

export default async function FivemProductViewPage({ params }) {
  const { lang } = await params;
  const dict = await getDictionary(lang);
  const initialProducts = await getPackages().catch(() => []);

  return (
    <FivemViewWrapper
      lang={lang}
      dict={dict}
      initialProducts={initialProducts}
    />
  );
}
