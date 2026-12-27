"use client";

import { useState, useEffect } from "react";
import {
  Plane,
  Download,
  Lock,
  CheckCircle2,
  ExternalLink,
  X,
  Copy,
  Check,
  Sparkles,
  ShieldCheck,
} from "lucide-react";
import { FaDiscord } from "react-icons/fa";
import { trackMsfsDownload } from "@/lib/store";

const DISCORD_INVITE_URL = "https://discord.gg/FbbVp5tcEZ";

export default function MsfsPurchasePanel({ product, lang = "en", onDownloaded }) {
  const isPt = lang === "pt-br";
  const [showMarketplaceModal, setShowMarketplaceModal] = useState(false);
  const [showDiscordGateModal, setShowDiscordGateModal] = useState(false);
  const [discordClicked, setDiscordClicked] = useState(false);
  const [discordVerified, setDiscordVerified] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [copiedSearch, setCopiedSearch] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("na_discord_member_verified");
    if (saved === "true") {
      setDiscordVerified(true);
      setDiscordClicked(true);
    }
  }, []);

  const triggerTrackedDownload = () => {
    trackMsfsDownload(product.id)
      .then((counts) => {
        if (counts && onDownloaded) onDownloaded(counts);
      })
      .catch(() => {});
    if (product.downloadUrl) {
      window.open(product.downloadUrl, "_blank", "noopener,noreferrer");
    }
  };

  const handleFreeDownloadClick = () => {
    if (discordVerified && product.downloadUrl) {
      triggerTrackedDownload();
      return;
    }
    setShowDiscordGateModal(true);
  };

  const handleOpenDiscordInvite = () => {
    setDiscordClicked(true);
    window.open(DISCORD_INVITE_URL, "_blank", "noopener,noreferrer");
  };

  const handleConfirmAndDownload = () => {
    if (!discordClicked) return;
    setVerifying(true);
    setTimeout(() => {
      localStorage.setItem("na_discord_member_verified", "true");
      setDiscordVerified(true);
      setVerifying(false);
      setShowDiscordGateModal(false);
      triggerTrackedDownload();
    }, 800);
  };

  const searchKeyword = product.marketplaceSearch || "New Age Studios";

  const handleCopySearch = () => {
    navigator.clipboard.writeText(searchKeyword);
    setCopiedSearch(true);
    setTimeout(() => setCopiedSearch(false), 2000);
  };

  if (product.isFree) {
    return (
      <>
        <div className="flex flex-col gap-3">
          <button
            type="button"
            onClick={handleFreeDownloadClick}
            className="w-full flex items-center justify-center gap-2.5 py-3.5 px-4 rounded-xl text-sm font-bold transition-all hover:brightness-110 active:scale-95 cursor-pointer"
            style={{
              background: "#22c55e",
              color: "#052e16",
              fontWeight: 800,
              boxShadow: "0 4px 20px rgba(34, 197, 94, 0.25)",
            }}
          >
            <Download size={17} strokeWidth={2.5} />
            {isPt ? "Baixar Gratuitamente" : "Free Download"}
          </button>

          {/* Discord Requirement Notice */}
          <div
            className="rounded-xl p-3.5 flex items-start gap-3"
            style={{
              background: "rgba(88, 101, 242, 0.1)",
              border: "1px solid rgba(88, 101, 242, 0.28)",
            }}
          >
            <div className="mt-0.5 text-[#5865F2] shrink-0">
              {discordVerified ? (
                <CheckCircle2 size={16} className="text-green-400" />
              ) : (
                <FaDiscord size={17} />
              )}
            </div>
            <div className="text-xs leading-relaxed">
              <p className="font-bold text-white mb-0.5">
                {discordVerified
                  ? isPt
                    ? "Requisito Concluído (Discord Verificado)"
                    : "Requirement Met (Discord Verified)"
                  : isPt
                  ? "Requisito para Download"
                  : "Download Requirement"}
              </p>
              <p className="text-white/65">
                {isPt
                  ? "É necessário estar no Discord oficial da New Age Studios para liberar o download deste produto gratuito."
                  : "You must be a member of the official New Age Studios Discord server to unlock this free download."}
              </p>
            </div>
          </div>
        </div>

        {/* Discord Verification Modal */}
        {showDiscordGateModal && (
          <div
            className="fixed inset-0 z-[120] flex items-center justify-center p-4"
            style={{ backgroundColor: "rgba(0,0,0,0.8)", backdropFilter: "blur(6px)" }}
          >
            <div
              className="rounded-2xl p-6 w-full max-w-md relative animate-modal-pop"
              style={{
                background: "#191919",
                border: "1px solid rgba(255,255,255,0.1)",
                boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.7)",
              }}
            >
              <button
                onClick={() => setShowDiscordGateModal(false)}
                className="absolute top-4 right-4 text-white/40 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>

              <div className="flex flex-col items-center text-center mb-6">
                <div
                  className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
                  style={{
                    background: "rgba(88, 101, 242, 0.15)",
                    border: "1px solid rgba(88, 101, 242, 0.3)",
                    color: "#5865F2",
                  }}
                >
                  <FaDiscord size={30} />
                </div>
                <h3 className="text-xl font-extrabold text-white mb-1.5" style={{ fontFamily: "'Barlow', sans-serif" }}>
                  {isPt ? "Entre no Discord da New Age Studios" : "Join the New Age Studios Discord"}
                </h3>
                <p className="text-xs sm:text-sm text-white/60 leading-relaxed">
                  {isPt
                    ? `Para baixar "${product.name}" gratuitamente, você precisa ser membro da nossa comunidade oficial no Discord.`
                    : `To download "${product.name}" for free, you need to be a member of our official Discord community.`}
                </p>
              </div>

              <div className="flex flex-col gap-3">
                {/* Step 1 */}
                <button
                  type="button"
                  onClick={handleOpenDiscordInvite}
                  className="w-full py-3.5 px-4 rounded-xl text-sm font-bold text-white flex items-center justify-center gap-2.5 transition-all hover:brightness-110 active:scale-95 cursor-pointer"
                  style={{ background: "#5865F2" }}
                >
                  <FaDiscord size={18} />
                  {isPt ? "1. Entrar no Discord Oficial" : "1. Join Official Discord"}
                  <ExternalLink size={14} className="opacity-80" />
                </button>

                {/* Step 2 */}
                <button
                  type="button"
                  onClick={handleConfirmAndDownload}
                  disabled={!discordClicked || verifying}
                  className="w-full py-3.5 px-4 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all hover:brightness-110 active:scale-95 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                  style={{
                    background: discordClicked ? "#f97316" : "rgba(255,255,255,0.06)",
                    color: "#ffffff",
                    border: "1px solid rgba(255,255,255,0.1)",
                  }}
                >
                  {verifying ? (
                    <span>{isPt ? "Verificando e liberando download..." : "Verifying & unlocking download..."}</span>
                  ) : (
                    <>
                      {discordClicked ? <Download size={16} /> : <Lock size={15} />}
                      {isPt
                        ? "2. Já estou no Discord — Liberar Download"
                        : "2. I'm in the Discord — Unlock Download"}
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  // Paid / Marketplace MSFS Product
  return (
    <>
      <div className="flex flex-col gap-3">
        <button
          type="button"
          onClick={() => setShowMarketplaceModal(true)}
          className="w-full flex items-center justify-center gap-2.5 py-3.5 px-4 rounded-xl text-sm font-bold transition-all hover:brightness-110 active:scale-95 cursor-pointer"
          style={{
            background: "linear-gradient(135deg, #f97316 0%, #ea580c 100%)",
            color: "#ffffff",
            boxShadow: "0 4px 20px rgba(249, 115, 22, 0.25)",
          }}
        >
          <Plane size={17} />
          {isPt
            ? "Disponível no Marketplace do Simulador"
            : "Available on In-Sim Marketplace"}
        </button>

        <div
          className="rounded-xl p-3.5 flex items-start gap-3"
          style={{
            background: "rgba(249, 115, 22, 0.08)",
            border: "1px solid rgba(249, 115, 22, 0.22)",
          }}
        >
          <ShieldCheck size={17} className="text-[#f97316] shrink-0 mt-0.5" />
          <p className="text-xs text-white/70 leading-relaxed">
            {isPt
              ? "Este produto é adquirido e instalado diretamente pela loja oficial (Marketplace) dentro do Microsoft Flight Simulator."
              : "This product is purchased and installed directly through the official In-Sim Marketplace inside Microsoft Flight Simulator."}
          </p>
        </div>
      </div>

      {/* Marketplace Instructions Modal */}
      {showMarketplaceModal && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center p-4"
          style={{ backgroundColor: "rgba(0,0,0,0.8)", backdropFilter: "blur(6px)" }}
        >
          <div
            className="rounded-2xl p-6 w-full max-w-md relative animate-modal-pop"
            style={{
              background: "#191919",
              border: "1px solid rgba(255,255,255,0.1)",
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.7)",
            }}
          >
            <button
              onClick={() => setShowMarketplaceModal(false)}
              className="absolute top-4 right-4 text-white/40 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X size={18} />
            </button>

            <div className="flex flex-col items-center text-center mb-5">
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
                style={{
                  background: "rgba(249, 115, 22, 0.12)",
                  border: "1px solid rgba(249, 115, 22, 0.3)",
                  color: "#f97316",
                }}
              >
                <Plane size={28} />
              </div>
              <span
                className="text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full mb-2"
                style={{
                  background: "rgba(249, 115, 22, 0.15)",
                  color: "#f97316",
                  border: "1px solid rgba(249, 115, 22, 0.3)",
                }}
              >
                Marketplace MSFS
              </span>
              <h3 className="text-xl font-extrabold text-white mb-1" style={{ fontFamily: "'Barlow', sans-serif" }}>
                {isPt ? "Como comprar no Flight Simulator" : "How to Buy in Flight Simulator"}
              </h3>
              <p className="text-xs sm:text-sm text-white/60">
                {isPt
                  ? "Siga os passos abaixo dentro do seu Microsoft Flight Simulator:"
                  : "Follow the steps below inside your Microsoft Flight Simulator:"}
              </p>
            </div>

            <div className="flex flex-col gap-3 mb-5 text-xs sm:text-sm text-white/80">
              <div className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-[#f97316] text-white font-bold text-xs flex items-center justify-center shrink-0">
                  1
                </span>
                <span>
                  {isPt
                    ? "Abra o Microsoft Flight Simulator e acesse o menu Marketplace."
                    : "Launch Microsoft Flight Simulator and open the Marketplace tab."}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-white/5 border border-white/10 flex flex-col gap-2">
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#f97316] text-white font-bold text-xs flex items-center justify-center shrink-0">
                    2
                  </span>
                  <span>
                    {isPt
                      ? "Pesquise pelo criador ou código do produto:"
                      : "Search for the creator or product code:"}
                  </span>
                </div>
                <div className="flex items-center justify-between bg-black/50 border border-white/10 rounded-lg px-3 py-2 ml-9">
                  <code className="text-[#f97316] font-bold text-xs">{searchKeyword}</code>
                  <button
                    type="button"
                    onClick={handleCopySearch}
                    className="text-white/60 hover:text-white flex items-center gap-1 text-xs cursor-pointer"
                  >
                    {copiedSearch ? <Check size={14} className="text-green-400" /> : <Copy size={14} />}
                    <span>{copiedSearch ? (isPt ? "Copiado" : "Copied") : (isPt ? "Copiar" : "Copy")}</span>
                  </button>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-[#f97316] text-white font-bold text-xs flex items-center justify-center shrink-0">
                  3
                </span>
                <span>
                  {isPt
                    ? `Selecione "${product.name}" e conclua a compra/download direto pelo simulador.`
                    : `Select "${product.name}" and complete the purchase & installation directly in-sim.`}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowMarketplaceModal(false)}
              className="w-full py-3 rounded-xl text-sm font-bold text-white transition-all hover:brightness-110 cursor-pointer"
              style={{ background: "#f97316" }}
            >
              {isPt ? "Entendi" : "Got it"}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
