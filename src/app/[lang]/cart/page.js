import { getPackages } from "@/lib/tebex";
import CartClient from "@/components/CartClient";
import { getDictionary } from "@/dictionaries";

export const metadata = {
  title: "Cart | NewAge Studios",
};

export default async function CartPage({ params }) {
  const { lang } = await params;
  const allPackages = await getPackages().catch(() => []);
  const dict = await getDictionary(lang);

  return (
    <main className="min-h-screen">
      <CartClient initialPackages={allPackages} dict={dict.cart} lang={lang} />
    </main>
  );
}
