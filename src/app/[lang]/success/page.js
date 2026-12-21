import { Suspense } from "react";
import { getDictionary } from "@/dictionaries";
import SuccessClient from "./SuccessClient";

export default async function SuccessPage({ params }) {
  const { lang } = await params;
  const dict = await getDictionary(lang);

  const t = dict.success || {
    title: "Order Complete!",
    subtitle: "Thank you! Your products are now available in your Portal Account.",
    itemsPurchased: "ITEMS PURCHASED",
    transactionId: "TRANSACTION ID",
    orderSummary: "ORDER SUMMARY",
    subtotal: "Subtotal",
    salesTax: "Sales Tax",
    total: "Total",
    downloadAssets: "Download Assets",
    continueShopping: "Continue Shopping",
    discord: "Discord",
    noItems: "No items to display.",
  };

  return (
    <Suspense fallback={<div className="min-h-screen bg-[#141414]" />}>
      <SuccessClient lang={lang} t={t} />
    </Suspense>
  );
}
