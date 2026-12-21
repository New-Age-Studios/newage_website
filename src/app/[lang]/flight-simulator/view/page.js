import { getInitialMsfsProducts } from "@/lib/store";
import { getDictionary } from "@/dictionaries";
import MsfsViewWrapper from "@/components/MsfsViewWrapper";

export default async function MsfsProductViewPage({ params }) {
  const { lang } = await params;
  const dict = await getDictionary(lang);
  const initialProducts = getInitialMsfsProducts();

  return (
    <MsfsViewWrapper
      lang={lang}
      dict={dict}
      initialProducts={initialProducts}
    />
  );
}
