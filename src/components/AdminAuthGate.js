"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { SignIn, SignOutButton, useUser } from "@clerk/react";
import {
  Lock,
  ShieldAlert,
  LogOut,
  ArrowLeft,
  Loader2,
  Shield,
  KeyRound,
} from "lucide-react";
import { isClerkConfigured, useAppAuth } from "./ClerkProviderWrapper";
import { assetPath } from "@/lib/base-path";

function checkIsAdminUser(user) {
  if (!user) return false;

  const role = String(user.publicMetadata?.role || "").toLowerCase().trim();
  if (
    role === "admin" ||
    role === "owner" ||
    user.publicMetadata?.isAdmin === true
  ) {
    return true;
  }

  const rawEmails = process.env.NEXT_PUBLIC_ADMIN_EMAILS || "";
  const allowlist = rawEmails
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

  if (allowlist.length > 0) {
    const verifiedEmails = (user.emailAddresses || [])
      .filter((e) => !e.verification || e.verification.status === "verified")
      .map((e) => (e.emailAddress || "").toLowerCase())
      .filter(Boolean);

    const primaryEmail = (
      user.primaryEmailAddress?.emailAddress || ""
    ).toLowerCase();

    const candidateEmails =
      verifiedEmails.length > 0
        ? verifiedEmails
        : primaryEmail
        ? [primaryEmail]
        : [];

    if (candidateEmails.some((email) => allowlist.includes(email))) {
      return true;
    }
  }

  return false;
}

function ClerkAdminGate({ lang, children }) {
  const isPt = lang === "pt-br";
  const { isLoaded, isSignedIn, user } = useUser();
  const adminUrl = assetPath(`/${lang}/admin/`);

  if (!isLoaded) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-6">
        <div
          className="rounded-2xl p-8 flex flex-col items-center gap-3 text-center max-w-sm w-full"
          style={{
            background: "#191919",
            border: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          <Loader2 size={28} className="text-[#f97316] animate-spin" />
          <p className="text-sm font-semibold text-white/75">
            {isPt ? "Verificando autenticação..." : "Checking authentication..."}
          </p>
        </div>
      </div>
    );
  }

  if (!isSignedIn) {
    return (
      <div className="min-h-[75vh] flex flex-col items-center justify-center px-4 py-10">
        <div className="text-center mb-6 max-w-md">
          <div
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full mb-3"
            style={{
              background: "rgba(249,115,22,0.12)",
              border: "1px solid rgba(249,115,22,0.25)",
            }}
          >
            <Lock size={13} className="text-[#f97316]" />
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#f97316]">
              New Age Studios — Admin
            </span>
          </div>
          <h1
            className="text-2xl sm:text-3xl font-extrabold text-white"
            style={{ fontFamily: "'Barlow', sans-serif" }}
          >
            {isPt ? "Acesso Restrito" : "Restricted Access"}
          </h1>
          <p className="text-xs sm:text-sm text-white/50 mt-1.5">
            {isPt
              ? "Faça login com sua conta de administrador para acessar o painel de gerenciamento."
              : "Sign in with your administrator account to access the management dashboard."}
          </p>
        </div>

        <div className="w-full flex justify-center">
          <SignIn
            routing="hash"
            fallbackRedirectUrl={adminUrl}
            appearance={{
              variables: {
                colorPrimary: "#f97316",
                colorBackground: "#191919",
                colorText: "#f2f2f2",
                colorTextSecondary: "#a1a1aa",
                colorInputBackground: "#242424",
                colorInputText: "#ffffff",
                borderRadius: "0.75rem",
              },
              elements: {
                card: {
                  border: "1px solid rgba(255,255,255,0.08)",
                  boxShadow: "0 20px 40px rgba(0,0,0,0.5)",
                },
              },
            }}
          />
        </div>

        <Link
          href={`/${lang}/`}
          className="mt-6 inline-flex items-center gap-2 text-xs font-semibold text-white/45 hover:text-white transition-colors"
        >
          <ArrowLeft size={14} />
          {isPt ? "Voltar para o site" : "Back to website"}
        </Link>
      </div>
    );
  }

  const isAdmin = checkIsAdminUser(user);

  if (!isAdmin) {
    const email =
      user?.primaryEmailAddress?.emailAddress ||
      user?.emailAddresses?.[0]?.emailAddress ||
      "";

    return (
      <div className="min-h-[70vh] flex items-center justify-center px-6 py-10">
        <div
          className="rounded-2xl p-8 max-w-md w-full text-center"
          style={{
            background: "#191919",
            border: "1px solid rgba(239,68,68,0.28)",
          }}
        >
          <div
            className="w-14 h-14 rounded-2xl mx-auto mb-4 flex items-center justify-center"
            style={{
              background: "rgba(239,68,68,0.12)",
              color: "#f87171",
            }}
          >
            <ShieldAlert size={28} />
          </div>

          <h1
            className="text-2xl font-extrabold text-white mb-2"
            style={{ fontFamily: "'Barlow', sans-serif" }}
          >
            {isPt ? "Acesso Negado" : "Access Denied"}
          </h1>

          <p className="text-sm text-white/60 leading-relaxed">
            {isPt
              ? "Sua conta está autenticada, mas não possui permissão de administrador."
              : "Your account is signed in, but does not have administrator permissions."}
          </p>

          {email && (
            <div className="mt-4 px-3.5 py-2 rounded-xl bg-black/40 border border-white/10 text-xs font-mono text-white/80 break-all">
              {email}
            </div>
          )}

          <div className="mt-5 p-4 rounded-xl bg-white/[0.03] border border-white/10 text-left text-xs text-white/55 leading-relaxed">
            <p className="font-bold text-white/80 mb-1 flex items-center gap-1.5">
              <KeyRound size={13} className="text-[#f97316]" />
              {isPt ? "Como liberar acesso admin:" : "How to grant admin access:"}
            </p>
            <p>
              {isPt ? (
                <>
                  No painel do Clerk, abra{" "}
                  <strong className="text-white/85">
                    Users → sua conta → Metadata → Public metadata
                  </strong>{" "}
                  e adicione{" "}
                  <code className="px-1.5 py-0.5 rounded bg-black/50 text-orange-400">
                    {"{\"role\": \"admin\"}"}
                  </code>{" "}
                  (ou adicione este e-mail ao secret{" "}
                  <code className="px-1.5 py-0.5 rounded bg-black/50 text-orange-400">
                    NEXT_PUBLIC_ADMIN_EMAILS
                  </code>
                  ).
                </>
              ) : (
                <>
                  In the Clerk Dashboard, go to{" "}
                  <strong className="text-white/85">
                    Users → your account → Metadata → Public metadata
                  </strong>{" "}
                  and set{" "}
                  <code className="px-1.5 py-0.5 rounded bg-black/50 text-orange-400">
                    {"{\"role\": \"admin\"}"}
                  </code>{" "}
                  (or add this email to{" "}
                  <code className="px-1.5 py-0.5 rounded bg-black/50 text-orange-400">
                    NEXT_PUBLIC_ADMIN_EMAILS
                  </code>
                  ).
                </>
              )}
            </p>
          </div>

          <div className="mt-6 flex flex-col sm:flex-row gap-3">
            <SignOutButton redirectUrl={adminUrl}>
              <button
                type="button"
                className="flex-1 py-2.5 px-4 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-2 transition-all hover:brightness-110 cursor-pointer"
                style={{ background: "#f97316" }}
              >
                <LogOut size={14} />
                {isPt ? "Trocar de conta" : "Switch account"}
              </button>
            </SignOutButton>

            <Link
              href={`/${lang}/`}
              className="flex-1 py-2.5 px-4 rounded-xl text-xs font-bold text-white/80 hover:text-white flex items-center justify-center gap-2 transition-all bg-white/5 border border-white/10 hover:bg-white/10"
            >
              <ArrowLeft size={14} />
              {isPt ? "Voltar ao site" : "Back to site"}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

function FallbackAdminGate({ lang, children }) {
  const isPt = lang === "pt-br";
  const localAuth = useAppAuth();
  const [checked, setChecked] = useState(false);
  const [isLocalhost, setIsLocalhost] = useState(false);
  const [nameInput, setNameInput] = useState("");

  useEffect(() => {
    const host = window.location.hostname;
    setIsLocalhost(host === "localhost" || host === "127.0.0.1");
    setChecked(true);
  }, []);

  if (!checked) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-6">
        <Loader2 size={28} className="text-[#f97316] animate-spin" />
      </div>
    );
  }

  if (!isLocalhost) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-6 py-10">
        <div
          className="rounded-2xl p-8 max-w-md w-full text-center"
          style={{
            background: "#191919",
            border: "1px solid rgba(249,115,22,0.3)",
          }}
        >
          <div
            className="w-14 h-14 rounded-2xl mx-auto mb-4 flex items-center justify-center"
            style={{
              background: "rgba(249,115,22,0.12)",
              color: "#f97316",
            }}
          >
            <Lock size={28} />
          </div>
          <h1
            className="text-2xl font-extrabold text-white mb-2"
            style={{ fontFamily: "'Barlow', sans-serif" }}
          >
            {isPt ? "Painel Admin Bloqueado" : "Admin Panel Locked"}
          </h1>
          <p className="text-sm text-white/60 leading-relaxed mb-5">
            {isPt
              ? "O sistema de login (Clerk) ainda não está configurado neste build de produção. Configure o secret NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY no GitHub Actions e publique novamente para habilitar o login seguro."
              : "Clerk authentication is not configured in this production build yet. Add NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY to GitHub Actions Secrets and redeploy to enable secure login."}
          </p>
          <Link
            href={`/${lang}/`}
            className="inline-flex items-center gap-2 py-2.5 px-5 rounded-xl text-xs font-bold text-white transition-all hover:brightness-110"
            style={{ background: "#f97316" }}
          >
            <ArrowLeft size={14} />
            {isPt ? "Voltar para o site" : "Back to website"}
          </Link>
        </div>
      </div>
    );
  }

  if (!localAuth.isSignedIn) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-6 py-10">
        <div
          className="rounded-2xl p-8 max-w-sm w-full"
          style={{
            background: "#191919",
            border: "1px solid rgba(255,255,255,0.1)",
          }}
        >
          <div className="text-center mb-6">
            <div
              className="w-12 h-12 rounded-2xl mx-auto mb-3 flex items-center justify-center"
              style={{ background: "rgba(249,115,22,0.12)", color: "#f97316" }}
            >
              <Shield size={24} />
            </div>
            <h1
              className="text-xl font-extrabold text-white"
              style={{ fontFamily: "'Barlow', sans-serif" }}
            >
              {isPt ? "Login Local (Desenvolvimento)" : "Local Dev Login"}
            </h1>
            <p className="text-xs text-white/50 mt-1">
              {isPt
                ? "Clerk não está configurado no .env.local. Informe seu nome para testar o painel localmente:"
                : "Clerk is not configured in .env.local. Enter your name to test locally:"}
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              localAuth.signInDemo(nameInput.trim() || "New Age Admin");
            }}
            className="flex flex-col gap-3"
          >
            <input
              type="text"
              required
              placeholder={isPt ? "Nome do administrador..." : "Admin name..."}
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl text-sm text-white bg-white/5 border border-white/10 outline-none focus:border-[#f97316]"
            />
            <button
              type="submit"
              className="w-full py-3 rounded-xl text-sm font-bold text-white transition-all hover:brightness-110 cursor-pointer"
              style={{ background: "#f97316" }}
            >
              {isPt ? "Entrar no Painel Local" : "Sign In Locally"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

export default function AdminAuthGate({ lang = "pt-br", children }) {
  if (isClerkConfigured) {
    return <ClerkAdminGate lang={lang}>{children}</ClerkAdminGate>;
  }
  return <FallbackAdminGate lang={lang}>{children}</FallbackAdminGate>;
}
