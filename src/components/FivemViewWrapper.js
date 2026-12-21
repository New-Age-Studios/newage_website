"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import FivemProductDetailClient from "@/components/FivemProductDetailClient";

function ViewInner({ lang, dict, initialProducts }) {
  const searchParams = useSearchParams();
  const id = searchParams?.get("id") || "";
  return (
    <FivemProductDetailClient
      productId={id}
      initialProducts={initialProducts}
      lang={lang}
      dict={dict}
    />
  );
}

export default function FivemViewWrapper({ lang, dict, initialProducts }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#141414]" />}>
      <ViewInner lang={lang} dict={dict} initialProducts={initialProducts} />
    </Suspense>
  );
}
