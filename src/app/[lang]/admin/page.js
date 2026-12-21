import { Shield } from "lucide-react";
import { getInitialMsfsProducts, getInitialForumPosts } from "@/lib/store";
import { isFirebaseConfigured, isFirebaseStorageConfigured } from "@/lib/firebase";
import AdminClient from "@/components/AdminClient";

export const metadata = {
  title: "Admin Panel | New Age Studios",
  robots: "noindex, nofollow",
};

export default async function AdminPage({ params }) {
  const { lang } = await params;
  const isPt = lang === "pt-br";
  const products = getInitialMsfsProducts();
  const posts = getInitialForumPosts();

  return (
    <div
      style={{
        fontFamily: "'Inter', sans-serif",
        background: "#141414",
        minHeight: "100vh",
        paddingTop: 80,
      }}
    >
      <div className="container mx-auto max-w-[1200px] px-6 lg:px-12 py-12">
        <div className="mb-8">
          <div
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full mb-3"
            style={{
              background: "rgba(249,115,22,0.12)",
              border: "1px solid rgba(249,115,22,0.25)",
            }}
          >
            <Shield size={13} className="text-[#f97316]" />
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#f97316]">
              New Age Studios — Admin
            </span>
          </div>
          <h1
            style={{
              fontSize: "clamp(1.75rem, 3vw, 2.25rem)",
              fontWeight: 800,
              color: "#f2f2f2",
              fontFamily: "'Barlow', sans-serif",
            }}
          >
            {isPt
              ? "Painel de Gerenciamento (MSFS & Fórum)"
              : "Management Dashboard (MSFS & Forum)"}
          </h1>
          <p className="text-xs sm:text-sm text-white/45 mt-1">
            {isPt
              ? "Gerencie manualmente os produtos de Flight Simulator (Marketplace MSFS e Downloads Free) e publique atualizações no Fórum de Desenvolvimento."
              : "Manually manage Flight Simulator products (Marketplace MSFS & Free Downloads) and publish updates to the Development Forum."}
          </p>
        </div>

        <AdminClient
          initialProducts={products}
          initialPosts={posts}
          firebaseActive={isFirebaseConfigured}
          storageActive={isFirebaseStorageConfigured}
          lang={lang}
        />
      </div>
    </div>
  );
}
