"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { completeAuthCallback } from "@/lib/cart-client";

function TebexCallbackInner() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const lang = params?.lang || "en";
  const [status, setStatus] = useState(
    lang === "pt-br"
      ? "Finalizando autenticação na Tebex..."
      : "Completing Tebex authentication..."
  );

  useEffect(() => {
    const packageId = searchParams?.get("packageId");
    const type = searchParams?.get("type") || "single";

    if (!packageId) {
      router.replace(`/${lang}/scripts/`);
      return;
    }

    completeAuthCallback({ packageId, type })
      .then((res) => {
        window.dispatchEvent(new Event("cart-updated"));
        if (res.ok && res.checkoutUrl) {
          window.location.href = res.checkoutUrl;
        } else if (res.ok) {
          router.replace(`/${lang}/cart/`);
        } else {
          setStatus(
            lang === "pt-br"
              ? "Não foi possível adicionar o pacote. Redirecionando..."
              : "Could not add package. Redirecting..."
          );
          setTimeout(() => router.replace(`/${lang}/scripts/`), 1500);
        }
      })
      .catch(() => {
        router.replace(`/${lang}/scripts/`);
      });
  }, [lang, router, searchParams]);

  return (
    <div
      className="min-h-screen flex items-center justify-center px-6"
      style={{ background: "#141414", fontFamily: "'Inter', sans-serif" }}
    >
      <div className="text-center">
        <div className="w-10 h-10 border-4 border-white/15 border-t-[#f97316] rounded-full animate-spin mx-auto mb-4" />
        <p className="text-sm text-white/70 font-medium">{status}</p>
      </div>
    </div>
  );
}

export default function TebexCallbackPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#141414]" />}>
      <TebexCallbackInner />
    </Suspense>
  );
}
