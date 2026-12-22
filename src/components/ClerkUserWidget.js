"use client";

import { useState } from "react";
import { useUser, SignInButton, UserButton } from "@clerk/react";
import { useAppAuth, isClerkConfigured } from "./ClerkProviderWrapper";
import { LogIn, LogOut, User, X } from "lucide-react";

function RealClerkWidget({ lang, label }) {
  const { isSignedIn, user } = useUser();
  const isPt = lang === "pt-br";

  if (isSignedIn) {
    return (
      <div className="flex items-center gap-2.5 bg-white/5 border border-white/10 rounded-xl px-3 py-1.5">
        <UserButton />
        <span className="text-xs font-bold text-white">
          {user?.fullName || user?.username || user?.firstName || "User"}
        </span>
      </div>
    );
  }

  return (
    <SignInButton mode="modal">
      <button
        type="button"
        className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-white transition-all hover:brightness-110 active:scale-95 cursor-pointer shrink-0"
        style={{ background: "#f97316" }}
      >
        <LogIn size={14} />
        {label || (isPt ? "Entrar / Criar conta" : "Sign In / Sign Up")}
      </button>
    </SignInButton>
  );
}

export function useResolvedAuth() {
  const localAuth = useAppAuth();
  // Safe hook usage since isClerkConfigured is a module constant
  if (isClerkConfigured) {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const { isSignedIn, user } = useUser();
    return {
      isSignedIn: Boolean(isSignedIn),
      userName: user?.fullName || user?.username || user?.firstName || "User",
      userAvatar: user?.imageUrl || "",
      isClerkConfigured: true,
    };
  }
  return {
    isSignedIn: localAuth.isSignedIn,
    userName: localAuth.user?.fullName || "",
    userAvatar: localAuth.user?.imageUrl || "/na-studios.svg",
    isClerkConfigured: false,
    signInDemo: localAuth.signInDemo,
    signOutDemo: localAuth.signOutDemo,
  };
}

export default function ClerkUserWidget({ lang = "en", label }) {
  const isPt = lang === "pt-br";
  const localAuth = useAppAuth();
  const [showModal, setShowModal] = useState(false);
  const [nameInput, setNameInput] = useState("");

  if (isClerkConfigured) {
    return <RealClerkWidget lang={lang} label={label} />;
  }

  if (localAuth.isSignedIn) {
    return (
      <div className="flex items-center gap-2.5 bg-white/5 border border-white/10 rounded-xl px-3 py-1.5">
        <div className="w-6 h-6 rounded-full bg-[#f97316] text-white font-bold text-xs flex items-center justify-center">
          {localAuth.user?.fullName?.charAt(0)?.toUpperCase() || "U"}
        </div>
        <span className="text-xs font-bold text-white">{localAuth.user?.fullName}</span>
        <button
          type="button"
          onClick={localAuth.signOutDemo}
          title={isPt ? "Sair" : "Sign Out"}
          className="text-white/40 hover:text-red-400 transition-colors ml-1 cursor-pointer"
        >
          <LogOut size={13} />
        </button>
      </div>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowModal(true)}
        className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-white transition-all hover:brightness-110 active:scale-95 cursor-pointer"
        style={{ background: "#f97316" }}
      >
        <LogIn size={14} />
        {isPt ? "Entrar / Identificar-se" : "Sign In"}
      </button>

      {showModal && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center p-4"
          style={{ backgroundColor: "rgba(0,0,0,0.8)", backdropFilter: "blur(6px)" }}
        >
          <div
            className="rounded-2xl p-6 w-full max-w-sm relative animate-modal-pop"
            style={{
              background: "#191919",
              border: "1px solid rgba(255,255,255,0.1)",
              boxShadow: "0 25px 50px -12px rgba(0,0,0,0.7)",
            }}
          >
            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 text-white/40 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X size={18} />
            </button>

            <div className="flex flex-col items-center text-center mb-5">
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center mb-3"
                style={{ background: "rgba(249,115,22,0.12)", color: "#f97316" }}
              >
                <User size={24} />
              </div>
              <h3 className="text-lg font-extrabold text-white" style={{ fontFamily: "'Barlow', sans-serif" }}>
                {isPt ? "Acesso ao Fórum (Clerk)" : "Forum Sign In (Clerk)"}
              </h3>
              <p className="text-xs text-white/50 mt-1">
                {isPt
                  ? "Configure NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY no .env.local para OAuth real do Clerk, ou informe seu nome para testar agora:"
                  : "Set NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY in .env.local for live Clerk OAuth, or enter a display name to test now:"}
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                localAuth.signInDemo(nameInput.trim() || "Piloto New Age");
                setShowModal(false);
              }}
              className="flex flex-col gap-3"
            >
              <input
                type="text"
                required
                placeholder={isPt ? "Seu nome ou apelido..." : "Your name or callsign..."}
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl text-sm text-white bg-white/5 border border-white/10 outline-none focus:border-[#f97316]"
              />
              <button
                type="submit"
                className="w-full py-3 rounded-xl text-sm font-bold text-white transition-all hover:brightness-110 cursor-pointer"
                style={{ background: "#f97316" }}
              >
                {isPt ? "Continuar" : "Continue"}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
