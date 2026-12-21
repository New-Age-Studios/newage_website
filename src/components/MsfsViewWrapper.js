"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import MsfsDetailClient from "@/components/MsfsDetailClient";

function ViewInner({ lang, dict, initialProducts }) {
  const searchParams = useSearchParams();
  const id = searchParams?.get("id") || "";
  return (
    <MsfsDetailClient
      productId={id}
      initialProducts={initialProducts}
      lang={lang}
      dict={dict}
    />
  );
}

export default function MsfsViewWrapper({ lang, dict, initialProducts }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#141414]" />}>
      <ViewInner lang={lang} dict={dict} initialProducts={initialProducts} />
    </Suspense>
  );
}
