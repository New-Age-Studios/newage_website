"use client";

import { useState, useEffect, useTransition } from "react";
import { History, LogOut, X, CheckCircle2, Link2 } from "lucide-react";
import {
  getBasketData,
  getAvailableAuthMethods,
  initiateLogin,
  logout,
} from "@/lib/cart-client";

export default function FivemCfxCard({
  lang = "pt-br",
  dict = {},
  variant = "bar", // "bar" (FiveM catalog header) | "cart" (Cart right sidebar)
}) {
  const isPt = lang === "pt-br";
  const [basket, setBasket] = useState(null);
  const [authMethods, setAuthMethods] = useState([]);
  const [manageOrdersOpen, setManageOrdersOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const refresh = () => {
    getBasketData()
      .then((data) => {
        setBasket(data);
        if (data?.username) {
          getAvailableAuthMethods(window.location.pathname)
            .then((methods) => setAuthMethods(methods || []))
            .catch(() => {});
        } else {
          setAuthMethods([]);
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    refresh();
    window.addEventListener("cart-updated", refresh);
    return () => window.removeEventListener("cart-updated", refresh);
  }, []);

  const handleLogin = (provider = "FiveM") => {
    startTransition(() => {
      initiateLogin(window.location.pathname, provider);
    });
  };

  const handleLogout = () => {
    startTransition(async () => {
      await logout();
      setBasket(null);
      setAuthMethods([]);
      window.dispatchEvent(new Event("cart-updated"));
    });
  };

  const username = basket?.username;
  const needsDiscord = authMethods.some((m) => m.name === "Discord");

  const ordersModal = manageOrdersOpen && (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        onClick={() => setManageOrdersOpen(false)}
      />
      <div
        className="relative w-full max-w-[500px] bg-[#141414] rounded-2xl shadow-2xl flex flex-col overflow-hidden"
        style={{
          border: "1px solid rgba(255,255,255,0.1)",
          height: "80vh",
          maxHeight: "650px",
        }}
      >
        <div className="flex items-center justify-between p-4 border-b border-white/10 bg-[#1a1a1a]">
          <div className="flex items-center gap-2 text-white">
            <History size={18} className="text-orange-500" />
            <span className="font-bold text-sm">
              {dict.manageOrders || (isPt ? "Meus Pedidos (Tebex)" : "Manage Orders")}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setManageOrdersOpen(false)}
            className="text-white/50 hover:text-white transition-colors p-1 cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>
        <div className="flex-1 w-full relative bg-white">
          <iframe
            src="https://portal.tebex.io/enter-email"
            className="absolute inset-0 w-full h-full border-none"
            title="Tebex Portal"
          />
        </div>
      </div>
    </div>
  );

  if (variant === "cart") {
    return (
      <>
        <div
          className="rounded-2xl p-5"
          style={{
            background: "#191919",
            border: "1px solid rgba(255,255,255,0.07)",
          }}
        >
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <img
                src="/tebexsmall.svg"
                alt="Cfx.re"
                className="h-4 w-auto object-contain opacity-90"
              />
              <span className="text-sm font-bold text-white">
                {isPt ? "Conta de Entrega (Cfx.re)" : "Delivery Account (Cfx.re)"}
              </span>
            </div>
            {username && (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-green-400">
                <CheckCircle2 size={12} />
                {isPt ? "Conectada" : "Connected"}
              </span>
            )}
          </div>

          {username ? (
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-7 h-7 rounded-full bg-[#f97316] text-white font-extrabold text-xs flex items-center justify-center shrink-0">
                    {username.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-sm font-bold text-white truncate">
                    {username}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={isPending}
                  className="text-xs font-semibold text-white/50 hover:text-red-400 transition-colors cursor-pointer inline-flex items-center gap-1 shrink-0"
                >
                  <LogOut size={13} />
                  {isPt ? "Trocar" : "Switch"}
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setManageOrdersOpen(true)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold text-white/75 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 transition-colors cursor-pointer"
                >
                  <History size={13} />
                  {dict.manageOrders || (isPt ? "Meus Pedidos" : "Manage Orders")}
                </button>
                {needsDiscord && (
                  <button
                    type="button"
                    onClick={() => handleLogin("Discord")}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold text-[#8ea1e1] hover:text-white bg-[#5865F2]/15 hover:bg-[#5865F2]/30 border border-[#5865F2]/30 transition-colors cursor-pointer"
                  >
                    {isPt ? "Vincular Discord" : "Link Discord"}
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <p className="text-xs text-white/50 leading-relaxed">
                {isPt
                  ? "Conecte sua conta Cfx.re para receber os mapas e scripts automaticamente no seu Cfx.re Portal ao finalizar."
                  : "Connect your Cfx.re account so your maps and scripts are delivered straight to your Cfx.re Portal at checkout."}
              </p>
              <button
                type="button"
                onClick={() => handleLogin("FiveM")}
                disabled={isPending}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-white/[0.08] hover:bg-white/[0.14] border border-white/12 transition-colors disabled:opacity-50 cursor-pointer"
              >
                <Link2 size={14} className="text-[#f97316]" />
                {isPending
                  ? isPt
                    ? "Conectando..."
                    : "Connecting..."
                  : isPt
                  ? "Conectar conta Cfx.re (FiveM)"
                  : "Connect Cfx.re Account (FiveM)"}
              </button>
            </div>
          )}
        </div>
        {ordersModal}
      </>
    );
  }

  // Compact bar variant (FiveM scripts catalog header)
  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        {username ? (
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs">
            <img
              src="/tebexsmall.svg"
              alt="Cfx.re"
              className="h-3.5 w-auto object-contain opacity-85"
            />
            <span className="text-white/55">Cfx.re:</span>
            <span className="font-bold text-white">{username}</span>
            <span className="w-px h-3.5 bg-white/10" />
            <button
              type="button"
              onClick={() => setManageOrdersOpen(true)}
              className="text-white/65 hover:text-[#f97316] transition-colors inline-flex items-center gap-1 cursor-pointer"
            >
              <History size={12} />
              {isPt ? "Pedidos" : "Orders"}
            </button>
            <button
              type="button"
              onClick={handleLogout}
              disabled={isPending}
              title={isPt ? "Desconectar Cfx.re" : "Disconnect Cfx.re"}
              className="text-white/45 hover:text-red-400 transition-colors cursor-pointer"
            >
              <LogOut size={12} />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setManageOrdersOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-white/55 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 transition-colors cursor-pointer"
          >
            <History size={13} className="text-[#f97316]" />
            {dict.manageOrders || (isPt ? "Meus Pedidos (Tebex)" : "My Orders (Tebex)")}
          </button>
        )}
      </div>
      {ordersModal}
    </>
  );
}
