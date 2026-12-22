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
  Plane,
  MessageSquareCode,
  Globe,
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

function AdminPortalShell({ lang, children }) {
  const isPt = lang === "pt-br";
  const otherLang = isPt ? "en" : "pt-br";
  const logoSrc = assetPath("/na-studios.svg");

  return (
    <div
      className="min-h-screen w-full grid lg:grid-cols-[44%_56%] relative overflow-hidden"
      style={{ background: "#0c0c0d", color: "#f5f5f7" }}
    >
      {/* Left Studio Brand Canvas (Desktop) */}
      <aside
        className="hidden lg:flex flex-col justify-between p-12 xl:p-16 relative overflow-hidden"
        style={{
          background:
            "radial-gradient(circle at 18% 18%, rgba(249,115,22,0.16) 0%, rgba(249,115,22,0.04) 36%, transparent 68%), #101012",
          borderRight: "1px solid rgba(255,255,255,0.07)",
        }}
      >
        {/* Subtle aeronautical coordinate grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.22]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
            maskImage:
              "radial-gradient(ellipse 80% 70% at 30% 35%, #000 20%, transparent 85%)",
          }}
        />

        {/* Top Brand Mark */}
        <div className="relative z-10 flex items-center justify-between">
          <Link
            href={`/${lang}/`}
            className="inline-flex items-center gap-3 group"
          >
            <img
              src={logoSrc}
              alt="New Age Studios"
              className="h-9 w-auto object-contain transition-opacity group-hover:opacity-90"
              style={{ filter: "brightness(0) invert(1)" }}
            />
          </Link>
          <span
            className="text-[11px] font-mono uppercase tracking-[0.18em] px-2.5 py-1 rounded-md"
            style={{
              background: "rgba(249,115,22,0.1)",
              color: "#fb923c",
              border: "1px solid rgba(249,115,22,0.22)",
            }}
          >
            Studio Ops
          </span>
        </div>

        {/* Center Thesis */}
        <div className="relative z-10 max-w-md my-auto py-12">
          <div className="inline-flex items-center gap-2 mb-5">
            <span className="w-2 h-2 rounded-full bg-[#f97316]" />
            <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-white/50">
              MSFS 2024 · FIVEM · FIRESTORE
            </span>
          </div>

          <h2
            className="text-4xl xl:text-[2.65rem] font-extrabold text-white leading-[1.08] tracking-tight mb-4"
            style={{ fontFamily: "'Barlow', sans-serif" }}
          >
            {isPt ? (
              <>
                Centro de controle da{" "}
                <span className="text-[#f97316]">New Age Studios</span>.
              </>
            ) : (
              <>
                <span className="text-[#f97316]">New Age Studios</span>{" "}
                control center.
              </>
            )}
          </h2>

          <p className="text-sm text-white/55 leading-relaxed mb-10">
            {isPt
              ? "Publique cenários do Microsoft Flight Simulator, gerencie downloads exclusivos da comunidade e atualize o fórum de desenvolvimento em tempo real."
              : "Publish Microsoft Flight Simulator sceneries, manage free community downloads, and post live updates to the development forum."}
          </p>

          {/* Compact real capability list */}
          <div className="flex flex-col gap-3.5">
            <div
              className="flex items-start gap-3.5 p-4 rounded-xl"
              style={{
                background: "rgba(255,255,255,0.025)",
                border: "1px solid rgba(255,255,255,0.06)",
              }}
            >
              <div
                className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                style={{
                  background: "rgba(249,115,22,0.12)",
                  color: "#f97316",
                }}
              >
                <Plane size={17} />
              </div>
              <div>
                <p className="text-sm font-bold text-white">
                  {isPt ? "Catálogo Flight Simulator" : "Flight Simulator Catalog"}
                </p>
                <p className="text-xs text-white/45 mt-0.5 leading-relaxed">
                  {isPt
                    ? "Produtos Marketplace MSFS, tags oficiais e downloads gratuitos com verificação do Discord."
                    : "In-sim Marketplace listings, official badges, and Discord-gated free releases."}
                </p>
              </div>
            </div>

            <div
              className="flex items-start gap-3.5 p-4 rounded-xl"
              style={{
                background: "rgba(255,255,255,0.025)",
                border: "1px solid rgba(255,255,255,0.06)",
              }}
            >
              <div
                className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                style={{
                  background: "rgba(249,115,22,0.12)",
                  color: "#f97316",
                }}
              >
                <MessageSquareCode size={17} />
              </div>
              <div>
                <p className="text-sm font-bold text-white">
                  {isPt ? "Fórum & Devlogs" : "Forum & Devlogs"}
                </p>
                <p className="text-xs text-white/45 mt-0.5 leading-relaxed">
                  {isPt
                    ? "Postagens de progresso sincronizadas instantaneamente com o Firebase Firestore."
                    : "Development progress posts synced live through Firebase Firestore."}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Legal / Status Line */}
        <div className="relative z-10 flex items-center justify-between text-xs text-white/35 pt-6 border-t border-white/[0.06]">
          <span>© {new Date().getFullYear()} New Age Studios</span>
          <span className="font-mono text-[11px] text-white/40">
            ADMIN PORTAL
          </span>
        </div>
      </aside>

      {/* Right Auth Workspace */}
      <main className="flex flex-col min-h-screen relative">
        {/* Minimal Floating Header Controls (Back + Language) */}
        <div className="w-full px-6 sm:px-10 pt-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href={`/${lang}/`} className="lg:hidden">
              <img
                src={logoSrc}
                alt="New Age Studios"
                className="h-7 w-auto object-contain"
                style={{ filter: "brightness(0) invert(1)" }}
              />
            </Link>
            <Link
              href={`/${lang}/`}
              className="inline-flex items-center gap-2 text-xs font-semibold text-white/55 hover:text-white transition-colors px-3 py-1.5 rounded-lg hover:bg-white/[0.05]"
            >
              <ArrowLeft size={14} />
              <span>{isPt ? "Voltar ao site" : "Back to site"}</span>
            </Link>
          </div>

          <Link
            href={`/${otherLang}/admin/`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/55 hover:text-white transition-colors px-3 py-1.5 rounded-lg border border-white/[0.08] hover:border-white/20 bg-white/[0.02]"
          >
            <Globe size={13} />
            <span>{isPt ? "EN" : "PT"}</span>
          </Link>
        </div>

        {/* Centered Auth Card Area */}
        <div className="flex-1 flex flex-col items-center justify-center px-6 py-10">
          <div className="w-full max-w-[420px]">{children}</div>
        </div>

        {/* Subtle Bottom Security Caption */}
        <div className="w-full px-6 pb-6 text-center">
          <p className="text-[11px] text-white/30">
            {isPt
              ? "Área restrita a administradores autorizados da New Age Studios."
              : "Restricted to authorized New Age Studios administrators."}
          </p>
        </div>
      </main>
    </div>
  );
}

function ClerkAdminGate({ lang, children }) {
  const isPt = lang === "pt-br";
  const { isLoaded, isSignedIn, user } = useUser();
  const adminUrl = assetPath(`/${lang}/admin/`);

  if (!isLoaded) {
    return (
      <AdminPortalShell lang={lang}>
        <div
          className="rounded-2xl p-10 flex flex-col items-center gap-4 text-center"
          style={{
            background: "#151517",
            border: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center"
            style={{ background: "rgba(249,115,22,0.12)" }}
          >
            <Loader2 size={24} className="text-[#f97316] animate-spin" />
          </div>
          <div>
            <p className="text-sm font-bold text-white">
              {isPt ? "Verificando sessão..." : "Checking session..."}
            </p>
            <p className="text-xs text-white/45 mt-1">
              {isPt
                ? "Conectando ao provedor de autenticação."
                : "Connecting to authentication provider."}
            </p>
          </div>
        </div>
      </AdminPortalShell>
    );
  }

  if (!isSignedIn) {
    return (
      <AdminPortalShell lang={lang}>
        <div className="mb-6">
          <div
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full mb-3.5"
            style={{
              background: "rgba(249,115,22,0.12)",
              border: "1px solid rgba(249,115,22,0.25)",
            }}
          >
            <Lock size={12} className="text-[#f97316]" />
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#fb923c]">
              {isPt ? "Autenticação Obrigatória" : "Authentication Required"}
            </span>
          </div>

          <h1
            className="text-3xl font-extrabold text-white tracking-tight"
            style={{ fontFamily: "'Barlow', sans-serif" }}
          >
            {isPt ? "Acessar Painel Admin" : "Sign in to Admin"}
          </h1>
          <p className="text-sm text-white/50 mt-1.5 leading-relaxed">
            {isPt
              ? "Entre com sua conta autorizada para gerenciar o catálogo e o fórum."
              : "Sign in with your authorized account to manage the catalog and forum."}
          </p>
        </div>

        <div className="w-full flex justify-center">
          <SignIn routing="hash" fallbackRedirectUrl={adminUrl} />
        </div>
      </AdminPortalShell>
    );
  }

  const isAdmin = checkIsAdminUser(user);

  if (!isAdmin) {
    const email =
      user?.primaryEmailAddress?.emailAddress ||
      user?.emailAddresses?.[0]?.emailAddress ||
      "";

    return (
      <AdminPortalShell lang={lang}>
        <div
          className="rounded-2xl p-8 text-center"
          style={{
            background: "#151517",
            border: "1px solid rgba(239,68,68,0.26)",
            boxShadow: "0 24px 64px rgba(0,0,0,0.55)",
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
              ? "Esta conta está autenticada, mas não tem permissão de administrador."
              : "This account is signed in, but does not have administrator permission."}
          </p>

          {email && (
            <div className="mt-4 px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/10 text-xs font-mono text-white/85 break-all">
              {email}
            </div>
          )}

          <div className="mt-5 p-4 rounded-xl bg-white/[0.025] border border-white/[0.08] text-left text-xs text-white/55 leading-relaxed">
            <p className="font-bold text-white/85 mb-1.5 flex items-center gap-1.5">
              <KeyRound size={13} className="text-[#f97316]" />
              {isPt ? "Como autorizar esta conta:" : "How to authorize this account:"}
            </p>
            <p>
              {isPt ? (
                <>
                  No Clerk Dashboard, abra{" "}
                  <strong className="text-white/90">
                    Users → sua conta → Metadata → Public metadata
                  </strong>{" "}
                  e salve{" "}
                  <code className="px-1.5 py-0.5 rounded bg-black/50 text-orange-400">
                    {'{"role": "admin"}'}
                  </code>{" "}
                  — depois atualize esta página.
                </>
              ) : (
                <>
                  In the Clerk Dashboard, open{" "}
                  <strong className="text-white/90">
                    Users → your account → Metadata → Public metadata
                  </strong>{" "}
                  and save{" "}
                  <code className="px-1.5 py-0.5 rounded bg-black/50 text-orange-400">
                    {'{"role": "admin"}'}
                  </code>{" "}
                  — then reload this page.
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
      </AdminPortalShell>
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
      <AdminPortalShell lang={lang}>
        <div className="flex justify-center py-12">
          <Loader2 size={28} className="text-[#f97316] animate-spin" />
        </div>
      </AdminPortalShell>
    );
  }

  if (!isLocalhost) {
    return (
      <AdminPortalShell lang={lang}>
        <div
          className="rounded-2xl p-8 text-center"
          style={{
            background: "#151517",
            border: "1px solid rgba(249,115,22,0.28)",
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
          <p className="text-sm text-white/55 leading-relaxed mb-6">
            {isPt
              ? "Configure o secret NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY no GitHub Actions e publique novamente para habilitar o login seguro."
              : "Add NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY in GitHub Actions Secrets and redeploy to enable secure login."}
          </p>
          <Link
            href={`/${lang}/`}
            className="inline-flex items-center gap-2 py-2.5 px-5 rounded-xl text-xs font-bold text-white transition-all hover:brightness-110"
            style={{ background: "#f97316" }}
          >
            <ArrowLeft size={14} />
            {isPt ? "Voltar ao site" : "Back to site"}
          </Link>
        </div>
      </AdminPortalShell>
    );
  }

  if (!localAuth.isSignedIn) {
    return (
      <AdminPortalShell lang={lang}>
        <div
          className="rounded-2xl p-8"
          style={{
            background: "#151517",
            border: "1px solid rgba(255,255,255,0.09)",
            boxShadow: "0 24px 64px rgba(0,0,0,0.55)",
          }}
        >
          <div className="mb-6">
            <div
              className="w-11 h-11 rounded-xl mb-4 flex items-center justify-center"
              style={{ background: "rgba(249,115,22,0.12)", color: "#f97316" }}
            >
              <Shield size={22} />
            </div>
            <h1
              className="text-2xl font-extrabold text-white"
              style={{ fontFamily: "'Barlow', sans-serif" }}
            >
              {isPt ? "Login Local (Dev)" : "Local Dev Sign In"}
            </h1>
            <p className="text-xs text-white/50 mt-1 leading-relaxed">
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
            className="flex flex-col gap-3.5"
          >
            <input
              type="text"
              required
              placeholder={isPt ? "Nome do administrador..." : "Admin name..."}
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl text-sm text-white bg-[#1e1e22] border border-white/12 outline-none focus:border-[#f97316]"
            />
            <button
              type="submit"
              className="w-full py-3 rounded-xl text-sm font-bold text-white transition-all hover:brightness-110 cursor-pointer"
              style={{ background: "#f97316" }}
            >
              {isPt ? "Entrar no Painel" : "Enter Dashboard"}
            </button>
          </form>
        </div>
      </AdminPortalShell>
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
