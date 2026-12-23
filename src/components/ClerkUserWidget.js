"use client";

import { useState } from "react";
import { useUser, useClerk, SignInButton } from "@clerk/react";
import { useAppAuth, isClerkConfigured } from "./ClerkProviderWrapper";
import { LogIn, LogOut, Settings, User, X } from "lucide-react";

function RealClerkWidget({ lang, label, compact = false }) {
  const { isSignedIn, user } = useUser();
  const { openUserProfile, signOut } = useClerk();
  const [signingOut, setSigningOut] = useState(false);
  const isPt = lang === "pt-br";

  if (isSignedIn) {
    const displayName =
      user?.fullName || user?.username || user?.firstName || "User";

    const handleSignOut = async () => {
      if (signingOut) return;
      setSigningOut(true);
      try {
        await signOut();
      } finally {
        setSigningOut(false);
      }
    };

    return (
      <div className="inline-flex items-center gap-1.5 bg-white/[0.06] border border-white/10 rounded-xl pl-2 pr-1.5 py-1">
        <div className="flex items-center gap-2 min-w-0 pr-0.5">
          {user?.imageUrl ? (
            <img
              src={user.imageUrl}
              alt={displayName}
              className="w-7 h-7 rounded-full object-cover border border-white/15 shrink-0"
            />
          ) : (
            <div className="w-7 h-7 rounded-full bg-[#f97316] text-white font-bold text-xs flex items-center justify-center shrink-0">
              {displayName.charAt(0).toUpperCase()}
            </div>
          )}
          <span
            className={`text-xs font-bold text-white truncate ${
              compact ? "max-w-[100px] xl:max-w-[130px]" : "max-w-[140px]"
            }`}
          >
            {displayName}
          </span>
        </div>

        <span className="w-px h-4 bg-white/10 shrink-0" aria-hidden="true" />

        <button
          type="button"
          onClick={() => openUserProfile()}
          title={isPt ? "Configurações da conta" : "Account settings"}
          aria-label={isPt ? "Configurações da conta" : "Account settings"}
          className="p-1.5 rounded-lg text-white/60 hover:text-[#f97316] hover:bg-white/10 transition-colors cursor-pointer shrink-0"
        >
          <Settings size={14} />
        </button>

        <button
          type="button"
          onClick={handleSignOut}
          disabled={signingOut}
          title={isPt ? "Sair" : "Sign out"}
          aria-label={isPt ? "Sair" : "Sign out"}
          className="inline-flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-xs font-semibold text-white/65 hover:text-red-400 hover:bg-red-500/10 transition-colors disabled:opacity-40 cursor-pointer shrink-0"
        >
          <LogOut size={13} />
          {!compact && (
            <span className="hidden sm:inline">
              {isPt ? "Sair" : "Sign out"}
            </span>
          )}
        </button>
      </div>
    );
  }

  return (
    <SignInButton mode="modal">
      <button
        type="button"
        className={`flex items-center justify-center gap-2 rounded-xl text-xs font-bold text-white transition-all hover:brightness-110 active:scale-95 cursor-pointer shrink-0 whitespace-nowrap ${
          compact ? "px-3.5 py-2" : "px-4 py-2"
        }`}
        style={{ background: "#f97316" }}
      >
        <LogIn size={14} />
        {label ||
          (compact
            ? isPt
              ? "Entrar"
              : "Sign In"
            : isPt
            ? "Entrar / Criar conta"
            : "Sign In / Sign Up")}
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
      userId: user?.id || "",
      userName: user?.fullName || user?.username || user?.firstName || "User",
      userAvatar: user?.imageUrl || "",
      isClerkConfigured: true,
    };
  }
  return {
    isSignedIn: localAuth.isSignedIn,
    userId: localAuth.user?.id || "local-user",
    userName: localAuth.user?.fullName || "",
    userAvatar: localAuth.user?.imageUrl || "/na-studios.svg",
    isClerkConfigured: false,
    signInDemo: localAuth.signInDemo,
    signOutDemo: localAuth.signOutDemo,
  };
}

export default function ClerkUserWidget({ lang = "en", label, compact = false }) {
  const isPt = lang === "pt-br";
  const localAuth = useAppAuth();
  const [showModal, setShowModal] = useState(false);
  const [nameInput, setNameInput] = useState("");

  if (isClerkConfigured) {
    return <RealClerkWidget lang={lang} label={label} compact={compact} />;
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
