"use client";

import { useState, useTransition, useEffect } from "react";
import Link from "next/link";
import {
  Plane,
  MessageSquareCode,
  Plus,
  Trash2,
  Edit3,
  ExternalLink,
  Check,
  Database,
  Shield,
  Download,
  Pin,
  ArrowLeft,
  Globe,
} from "lucide-react";
import { assetPath } from "@/lib/base-path";
import {
  getMsfsProducts,
  getForumPosts,
  saveMsfsProduct,
  deleteMsfsProduct,
  saveForumPost,
  deleteForumPost,
} from "@/lib/store";
import { parseLocalizedDescription } from "@/lib/tebex";
import ClerkUserWidget from "./ClerkUserWidget";
import AdminImageUploader from "./AdminImageUploader";
import AdminAuthGate from "./AdminAuthGate";

const EMPTY_PRODUCT = {
  id: "",
  name: "",
  category: "Airports",
  simulatorVersion: "MSFS 2020 & 2024",
  isFree: false,
  hasMarketplaceTag: true,
  priceUSD: "19.99",
  downloadUrl: "",
  marketplaceSearch: "New Age Studios",
  image: "",
  galleryUrls: "",
  youtubeUrl: "",
  descriptionPt: "",
  descriptionEn: "",
};

const EMPTY_POST = {
  id: "",
  title: "",
  game: "MSFS",
  tag: "Devlog",
  pinned: false,
  authorName: "New Age Studios",
  authorRole: "Lead Developer",
  coverImage: "",
  youtubeUrl: "",
  contentPt: "",
  contentEn: "",
};

export default function AdminClient(props) {
  return (
    <AdminAuthGate lang={props.lang || "pt-br"}>
      <AdminDashboard {...props} />
    </AdminAuthGate>
  );
}

function AdminDashboard({
  initialProducts = [],
  initialPosts = [],
  firebaseActive = false,
  storageActive = false,
  lang = "pt-br",
}) {
  const isPt = lang === "pt-br";
  const [activeTab, setActiveTab] = useState("msfs"); // "msfs" | "forum"
  const [products, setProducts] = useState(initialProducts);
  const [posts, setPosts] = useState(initialPosts);
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT);
  const [postForm, setPostForm] = useState(EMPTY_POST);
  const [feedback, setFeedback] = useState("");
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    getMsfsProducts()
      .then((items) => {
        if (Array.isArray(items)) setProducts(items);
      })
      .catch(() => {});

    getForumPosts()
      .then((items) => {
        if (Array.isArray(items)) setPosts(items);
      })
      .catch(() => {});
  }, []);

  const notify = (msg) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(""), 3500);
  };

  // ==========================================
  // HANDLERS: MSFS PRODUCTS
  // ==========================================
  const handleEditProduct = (prod) => {
    const ptDesc = parseLocalizedDescription(prod.description || "", "pt-br");
    const enDesc = parseLocalizedDescription(prod.description || "", "en");
    const extraMedia = (prod.media || [])
      .map((m) => m.url)
      .filter((u) => u && u !== prod.image)
      .join("\n");

    setProductForm({
      id: prod.id || "",
      name: prod.name || "",
      category: prod.category || "Airports",
      simulatorVersion: prod.simulatorVersion || "MSFS 2020 & 2024",
      isFree: Boolean(prod.isFree),
      hasMarketplaceTag:
        prod.hasMarketplaceTag !== undefined
          ? Boolean(prod.hasMarketplaceTag)
          : !prod.isFree,
      priceUSD: prod.priceUSD !== undefined ? String(prod.priceUSD) : "0",
      downloadUrl: prod.downloadUrl || "",
      marketplaceSearch: prod.marketplaceSearch || "New Age Studios",
      image: prod.image || "",
      galleryUrls: extraMedia,
      youtubeUrl: prod.youtubeUrl || "",
      descriptionPt: ptDesc,
      descriptionEn: enDesc,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSaveProduct = (e) => {
    e.preventDefault();
    startTransition(async () => {
      const saved = await saveMsfsProduct(productForm);
      setProducts((prev) => {
        const exists = prev.some((p) => p.id === saved.id);
        return exists
          ? prev.map((p) => (p.id === saved.id ? saved : p))
          : [saved, ...prev];
      });
      setProductForm(EMPTY_PRODUCT);
      notify(
        isPt
          ? `Produto "${saved.name}" salvo com sucesso!`
          : `Product "${saved.name}" saved successfully!`
      );
    });
  };

  const handleDeleteProduct = (id) => {
    if (
      !confirm(
        isPt
          ? "Tem certeza que deseja excluir este produto do Flight Simulator?"
          : "Are you sure you want to delete this Flight Simulator product?"
      )
    )
      return;

    startTransition(async () => {
      await deleteMsfsProduct(id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
      notify(isPt ? "Produto removido." : "Product removed.");
    });
  };

  // ==========================================
  // HANDLERS: FORUM POSTS
  // ==========================================
  const handleEditPost = (post) => {
    const ptContent = parseLocalizedDescription(post.content || "", "pt-br");
    const enContent = parseLocalizedDescription(post.content || "", "en");
    setPostForm({
      id: post.id || "",
      title: post.title || "",
      game: post.game || "MSFS",
      tag: post.tag || "Devlog",
      pinned: Boolean(post.pinned),
      authorName: post.authorName || "New Age Studios",
      authorRole: post.authorRole || "Lead Developer",
      coverImage: post.coverImage || "",
      youtubeUrl: post.youtubeUrl || "",
      contentPt: ptContent,
      contentEn: enContent,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSavePost = (e) => {
    e.preventDefault();
    startTransition(async () => {
      const saved = await saveForumPost(postForm);
      setPosts((prev) => {
        const exists = prev.some((p) => p.id === saved.id);
        return exists
          ? prev.map((p) => (p.id === saved.id ? saved : p))
          : [saved, ...prev];
      });
      setPostForm(EMPTY_POST);
      notify(
        isPt
          ? `Postagem "${saved.title}" publicada no Fórum!`
          : `Post "${saved.title}" published to Forum!`
      );
    });
  };

  const handleDeletePost = (id) => {
    if (
      !confirm(
        isPt
          ? "Tem certeza que deseja excluir esta postagem do Fórum?"
          : "Are you sure you want to delete this Forum post?"
      )
    )
      return;

    startTransition(async () => {
      await deleteForumPost(id);
      setPosts((prev) => prev.filter((p) => p.id !== id));
      notify(isPt ? "Postagem excluída." : "Post deleted.");
    });
  };

  const otherLang = isPt ? "en" : "pt-br";
  const logoSrc = assetPath("/na-studios.svg");

  return (
    <div style={{ background: "#121214", minHeight: "100vh" }}>
      {/* Dedicated Clean Admin Top Bar (no public navbar/footer clutter) */}
      <header
        className="sticky top-0 z-40"
        style={{
          background: "rgba(18,18,20,0.88)",
          backdropFilter: "blur(12px)",
          borderBottom: "1px solid rgba(255,255,255,0.07)",
        }}
      >
        <div className="container mx-auto max-w-[1200px] px-6 lg:px-12 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <Link href={`/${lang}/`} className="inline-flex items-center">
              <img
                src={logoSrc}
                alt="New Age Studios"
                className="h-7 w-auto object-contain"
                style={{ filter: "brightness(0) invert(1)" }}
              />
            </Link>
            <span className="text-white/15">|</span>
            <span
              className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md"
              style={{
                background: "rgba(249,115,22,0.12)",
                color: "#fb923c",
                border: "1px solid rgba(249,115,22,0.22)",
              }}
            >
              <Shield size={12} />
              Admin
            </span>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <Link
              href={`/${lang}/flight-simulator/`}
              className="hidden md:inline-flex items-center gap-1.5 text-xs font-semibold text-white/55 hover:text-white transition-colors px-2.5 py-1.5 rounded-lg hover:bg-white/[0.05]"
            >
              <Plane size={13} />
              MSFS
            </Link>
            <Link
              href={`/${lang}/forum/`}
              className="hidden md:inline-flex items-center gap-1.5 text-xs font-semibold text-white/55 hover:text-white transition-colors px-2.5 py-1.5 rounded-lg hover:bg-white/[0.05]"
            >
              <MessageSquareCode size={13} />
              {isPt ? "Fórum" : "Forum"}
            </Link>
            <Link
              href={`/${lang}/`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/60 hover:text-white transition-colors px-2.5 py-1.5 rounded-lg hover:bg-white/[0.05]"
            >
              <ArrowLeft size={13} />
              <span className="hidden sm:inline">
                {isPt ? "Ver site" : "View site"}
              </span>
            </Link>
            <Link
              href={`/${otherLang}/admin/`}
              className="inline-flex items-center gap-1 text-xs font-semibold text-white/55 hover:text-white transition-colors px-2.5 py-1.5 rounded-lg border border-white/[0.08] hover:border-white/20"
            >
              <Globe size={12} />
              {isPt ? "EN" : "PT"}
            </Link>
            <ClerkUserWidget lang={lang} />
          </div>
        </div>
      </header>

      <div className="container mx-auto max-w-[1200px] px-6 lg:px-12 py-10">
        <div className="mb-8">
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

        {/* Top Status Bar */}
        <div
          className="rounded-2xl p-4 sm:p-5 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4"
          style={{
            background: "#191919",
            border: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          <div className="flex items-center gap-3 flex-wrap">
            <span
              className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl"
              style={{
                background: firebaseActive
                  ? "rgba(34,197,94,0.14)"
                  : "rgba(249,115,22,0.14)",
                color: firebaseActive ? "#4ade80" : "#f97316",
                border: `1px solid ${
                  firebaseActive
                    ? "rgba(34,197,94,0.3)"
                    : "rgba(249,115,22,0.3)"
                }`,
              }}
            >
              <Database size={13} />
              {firebaseActive
                ? storageActive
                  ? "Firebase Firestore + Storage Conectados"
                  : "Firebase Firestore Conectado"
                : isPt
                ? "Banco Local Ativo (Pronto p/ Firebase no .env.local)"
                : "Local Store Active (Ready for Firebase in .env.local)"}
            </span>

            <span className="text-xs text-white/45 flex items-center gap-1.5">
              <Shield size={13} className="text-[#f97316]" />
              {isPt
                ? "FiveM sincronizado automaticamente via API Tebex"
                : "FiveM synced automatically via Tebex API"}
            </span>
          </div>
        </div>

      {/* Toast Feedback */}
      {feedback && (
        <div
          className="mb-6 p-4 rounded-xl flex items-center gap-2.5 text-sm font-bold"
          style={{
            background: "rgba(34,197,94,0.15)",
            color: "#4ade80",
            border: "1px solid rgba(34,197,94,0.3)",
          }}
        >
          <Check size={16} />
          <span>{feedback}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-3 mb-8">
        <button
          type="button"
          onClick={() => setActiveTab("msfs")}
          className="px-5 py-3 rounded-xl text-sm font-bold flex items-center gap-2 transition-all cursor-pointer"
          style={{
            background:
              activeTab === "msfs" ? "#f97316" : "rgba(255,255,255,0.05)",
            color: "#ffffff",
            border: "1px solid rgba(255,255,255,0.1)",
          }}
        >
          <Plane size={16} />
          {isPt
            ? `Produtos Flight Simulator (${products.length})`
            : `Flight Simulator Products (${products.length})`}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("forum")}
          className="px-5 py-3 rounded-xl text-sm font-bold flex items-center gap-2 transition-all cursor-pointer"
          style={{
            background:
              activeTab === "forum" ? "#f97316" : "rgba(255,255,255,0.05)",
            color: "#ffffff",
            border: "1px solid rgba(255,255,255,0.1)",
          }}
        >
          <MessageSquareCode size={16} />
          {isPt
            ? `Postagens do Fórum (${posts.length})`
            : `Forum Posts (${posts.length})`}
        </button>
      </div>

      {/* TAB 1: FLIGHT SIMULATOR PRODUCTS */}
      {activeTab === "msfs" && (
        <div className="grid lg:grid-cols-[1fr_420px] gap-8 items-start">
          {/* Product Form */}
          <form
            onSubmit={handleSaveProduct}
            className="rounded-2xl p-6 lg:p-8 flex flex-col gap-5"
            style={{
              background: "#191919",
              border: "1px solid rgba(255,255,255,0.07)",
            }}
          >
            <div className="flex items-center justify-between">
              <h2
                className="text-xl font-extrabold text-white"
                style={{ fontFamily: "'Barlow', sans-serif" }}
              >
                {productForm.id
                  ? isPt
                    ? "Editar Produto MSFS"
                    : "Edit MSFS Product"
                  : isPt
                  ? "Novo Produto Flight Simulator"
                  : "New Flight Simulator Product"}
              </h2>
              {productForm.id && (
                <button
                  type="button"
                  onClick={() => setProductForm(EMPTY_PRODUCT)}
                  className="text-xs text-orange-400 hover:underline cursor-pointer"
                >
                  {isPt ? "Cancelar edição" : "Cancel edit"}
                </button>
              )}
            </div>

            {/* Product Type Selector: Marketplace vs Free */}
            <div className="grid sm:grid-cols-2 gap-3 p-1.5 rounded-xl bg-black/40 border border-white/10">
              <button
                type="button"
                onClick={() =>
                  setProductForm((prev) => ({
                    ...prev,
                    isFree: false,
                    hasMarketplaceTag: true,
                  }))
                }
                className="py-3 px-4 rounded-lg text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
                style={{
                  background: !productForm.isFree
                    ? "rgba(249,115,22,0.2)"
                    : "transparent",
                  color: !productForm.isFree ? "#f97316" : "rgba(255,255,255,0.5)",
                  border: !productForm.isFree
                    ? "1px solid rgba(249,115,22,0.4)"
                    : "1px solid transparent",
                }}
              >
                <Plane size={15} />
                Marketplace MSFS (Pago)
              </button>

              <button
                type="button"
                onClick={() =>
                  setProductForm((prev) => ({
                    ...prev,
                    isFree: true,
                    hasMarketplaceTag: false,
                    priceUSD: "0",
                  }))
                }
                className="py-3 px-4 rounded-lg text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
                style={{
                  background: productForm.isFree
                    ? "rgba(34,197,94,0.2)"
                    : "transparent",
                  color: productForm.isFree ? "#4ade80" : "rgba(255,255,255,0.5)",
                  border: productForm.isFree
                    ? "1px solid rgba(34,197,94,0.4)"
                    : "1px solid transparent",
                }}
              >
                <Download size={15} />
                {isPt ? "Produto Free (Requer Discord)" : "Free Product (Requires Discord)"}
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-white/70 mb-1.5">
                  {isPt ? "Nome do Produto *" : "Product Name *"}
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: SBSP — Aeroporto de Congonhas"
                  value={productForm.name}
                  onChange={(e) =>
                    setProductForm({ ...productForm, name: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm text-white bg-white/5 border border-white/10 outline-none focus:border-[#f97316]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-white/70 mb-1.5">
                  {isPt ? "Categoria" : "Category"}
                </label>
                <select
                  value={productForm.category}
                  onChange={(e) =>
                    setProductForm({ ...productForm, category: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm text-white bg-[#222] border border-white/10 outline-none focus:border-[#f97316]"
                >
                  <option value="Airports">Airports (Aeroportos)</option>
                  <option value="Scenery">Scenery (Cenários)</option>
                  <option value="Aircraft">Aircraft (Aeronaves)</option>
                  <option value="Liveries">Liveries (Pinturas)</option>
                  <option value="Utilities">Utilities (Utilitários)</option>
                </select>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-white/70 mb-1.5">
                  {isPt ? "Compatibilidade do Simulador" : "Simulator Compatibility"}
                </label>
                <input
                  type="text"
                  placeholder="MSFS 2020 & 2024"
                  value={productForm.simulatorVersion}
                  onChange={(e) =>
                    setProductForm({
                      ...productForm,
                      simulatorVersion: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm text-white bg-white/5 border border-white/10 outline-none focus:border-[#f97316]"
                />
              </div>

              {!productForm.isFree ? (
                <div>
                  <label className="block text-xs font-bold text-white/70 mb-1.5">
                    {isPt ? "Preço Estimado (em USD)" : "Estimated Price (in USD)"}
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={productForm.priceUSD}
                    onChange={(e) =>
                      setProductForm({ ...productForm, priceUSD: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm text-white bg-white/5 border border-white/10 outline-none focus:border-[#f97316]"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-bold text-green-400 mb-1.5">
                    {isPt
                      ? "Link de Download (Liberado após Discord) *"
                      : "Download URL (Unlocked after Discord) *"}
                  </label>
                  <input
                    type="url"
                    required
                    placeholder="https://..."
                    value={productForm.downloadUrl}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        downloadUrl: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm text-white bg-white/5 border border-green-500/30 outline-none focus:border-green-400"
                  />
                </div>
              )}
            </div>

            {/* Marketplace Tag & Search Keyword */}
            <div className="grid sm:grid-cols-2 gap-4 items-center">
              <label className="flex items-center gap-2.5 text-xs font-bold text-white/80 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={productForm.hasMarketplaceTag}
                  onChange={(e) =>
                    setProductForm({
                      ...productForm,
                      hasMarketplaceTag: e.target.checked,
                    })
                  }
                  className="w-4 h-4 accent-[#f97316]"
                />
                <span>
                  {isPt
                    ? "Exibir tag 'Marketplace MSFS' no produto"
                    : "Display 'Marketplace MSFS' tag on product"}
                </span>
              </label>

              {!productForm.isFree && (
                <div>
                  <label className="block text-xs font-bold text-white/70 mb-1">
                    {isPt
                      ? "Termo de busca no Marketplace do MSFS"
                      : "MSFS Marketplace Search Term"}
                  </label>
                  <input
                    type="text"
                    placeholder="New Age Studios"
                    value={productForm.marketplaceSearch}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        marketplaceSearch: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl text-xs text-white bg-white/5 border border-white/10 outline-none focus:border-[#f97316]"
                  />
                </div>
              )}
            </div>

            <AdminImageUploader
              label={
                isPt
                  ? "Imagem Principal (Capa) *"
                  : "Cover Image *"
              }
              value={productForm.image}
              onChange={(url) =>
                setProductForm((prev) => ({ ...prev, image: url }))
              }
              folder="msfs-products"
              required={true}
              isPt={isPt}
              storageActive={storageActive}
              onNotify={notify}
            />

            <div>
              <label className="block text-xs font-bold text-white/70 mb-1.5">
                {isPt
                  ? "URL de Vídeo do YouTube (Opcional)"
                  : "YouTube Video URL (Optional)"}
              </label>
              <input
                type="text"
                placeholder="https://www.youtube.com/watch?v=..."
                value={productForm.youtubeUrl}
                onChange={(e) =>
                  setProductForm({
                    ...productForm,
                    youtubeUrl: e.target.value,
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-xl text-sm text-white bg-white/5 border border-white/10 outline-none focus:border-[#f97316]"
              />
            </div>

            <AdminImageUploader
              label={
                isPt
                  ? "Galeria de Imagens Extras (Opcional — pode enviar várias)"
                  : "Extra Gallery Images (Optional — multiple files supported)"
              }
              value={productForm.galleryUrls}
              onChange={(urls) =>
                setProductForm((prev) => ({ ...prev, galleryUrls: urls }))
              }
              folder="msfs-products/gallery"
              multiple={true}
              isPt={isPt}
              storageActive={storageActive}
              onNotify={notify}
            />

            <div>
              <label className="block text-xs font-bold text-white/70 mb-1.5">
                {isPt
                  ? "Descrição em Português (aceita HTML, ex: <p>, <br>)"
                  : "Portuguese Description (HTML supported)"}
              </label>
              <textarea
                rows={4}
                required
                placeholder="<p>Descrição detalhada do cenário ou aeronave...</p>"
                value={productForm.descriptionPt}
                onChange={(e) =>
                  setProductForm({
                    ...productForm,
                    descriptionPt: e.target.value,
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-xl text-sm text-white bg-white/5 border border-white/10 outline-none focus:border-[#f97316]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-white/70 mb-1.5">
                {isPt
                  ? "Descrição em Inglês (Opcional — usa a em PT se vazio)"
                  : "English Description (Optional)"}
              </label>
              <textarea
                rows={4}
                placeholder="<p>Detailed description in English...</p>"
                value={productForm.descriptionEn}
                onChange={(e) =>
                  setProductForm({
                    ...productForm,
                    descriptionEn: e.target.value,
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-xl text-sm text-white bg-white/5 border border-white/10 outline-none focus:border-[#f97316]"
              />
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="w-full py-3.5 rounded-xl text-sm font-bold text-white flex items-center justify-center gap-2 transition-all hover:brightness-110 disabled:opacity-50 cursor-pointer"
              style={{ background: "#f97316" }}
            >
              <Plus size={16} />
              {isPending
                ? isPt
                  ? "Salvando..."
                  : "Saving..."
                : productForm.id
                ? isPt
                  ? "Atualizar Produto MSFS"
                  : "Update MSFS Product"
                : isPt
                ? "Publicar Produto no Flight Simulator"
                : "Publish Flight Simulator Product"}
            </button>
          </form>

          {/* Existing MSFS Products List */}
          <div
            className="rounded-2xl p-6 flex flex-col gap-4"
            style={{
              background: "#191919",
              border: "1px solid rgba(255,255,255,0.07)",
            }}
          >
            <h3 className="text-base font-bold text-white">
              {isPt ? "Produtos Cadastrados" : "Published Products"}
            </h3>

            <div className="flex flex-col gap-3">
              {products.map((prod) => (
                <div
                  key={prod.id}
                  className="p-3.5 rounded-xl bg-black/30 border border-white/10 flex items-center gap-3"
                >
                  <img
                    src={prod.image}
                    alt={prod.name}
                    className="w-14 h-12 rounded-lg object-cover shrink-0 bg-black"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-white truncate">
                      {prod.name}
                    </p>
                    <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                      {prod.hasMarketplaceTag || !prod.isFree ? (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-orange-500/20 text-orange-400">
                          Marketplace MSFS
                        </span>
                      ) : null}
                      {prod.isFree ? (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-green-500/20 text-green-400">
                          FREE (Discord)
                        </span>
                      ) : (
                        <span className="text-[10px] text-white/50">
                          ${prod.priceUSD}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <Link
                      href={`/${lang}/flight-simulator/view/?id=${encodeURIComponent(prod.id)}`}
                      className="p-2 rounded-lg text-white/50 hover:text-white hover:bg-white/10"
                      title={isPt ? "Ver página" : "View page"}
                    >
                      <ExternalLink size={14} />
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleEditProduct(prod)}
                      className="p-2 rounded-lg text-white/50 hover:text-orange-400 hover:bg-white/10 cursor-pointer"
                      title={isPt ? "Editar" : "Edit"}
                    >
                      <Edit3 size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteProduct(prod.id)}
                      className="p-2 rounded-lg text-white/50 hover:text-red-400 hover:bg-white/10 cursor-pointer"
                      title={isPt ? "Excluir" : "Delete"}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}

              {products.length === 0 && (
                <p className="text-xs text-white/40 py-6 text-center">
                  {isPt
                    ? "Nenhum produto cadastrado."
                    : "No products registered yet."}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: FORUM POSTS */}
      {activeTab === "forum" && (
        <div className="grid lg:grid-cols-[1fr_420px] gap-8 items-start">
          {/* Post Form */}
          <form
            onSubmit={handleSavePost}
            className="rounded-2xl p-6 lg:p-8 flex flex-col gap-5"
            style={{
              background: "#191919",
              border: "1px solid rgba(255,255,255,0.07)",
            }}
          >
            <div className="flex items-center justify-between">
              <h2
                className="text-xl font-extrabold text-white"
                style={{ fontFamily: "'Barlow', sans-serif" }}
              >
                {postForm.id
                  ? isPt
                    ? "Editar Postagem do Fórum"
                    : "Edit Forum Post"
                  : isPt
                  ? "Nova Postagem de Desenvolvimento"
                  : "New Development Post"}
              </h2>
              {postForm.id && (
                <button
                  type="button"
                  onClick={() => setPostForm(EMPTY_POST)}
                  className="text-xs text-orange-400 hover:underline cursor-pointer"
                >
                  {isPt ? "Cancelar edição" : "Cancel edit"}
                </button>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-white/70 mb-1.5">
                {isPt ? "Título da Postagem *" : "Post Title *"}
              </label>
              <input
                type="text"
                required
                placeholder="Ex: Devlog #1 — Novo Aeroporto para o MSFS 2024"
                value={postForm.title}
                onChange={(e) =>
                  setPostForm({ ...postForm, title: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl text-sm text-white bg-white/5 border border-white/10 outline-none focus:border-[#f97316]"
              />
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-white/70 mb-1.5">
                  {isPt ? "Jogo / Categoria" : "Game / Category"}
                </label>
                <select
                  value={postForm.game}
                  onChange={(e) =>
                    setPostForm({ ...postForm, game: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm text-white bg-[#222] border border-white/10 outline-none focus:border-[#f97316]"
                >
                  <option value="MSFS">Flight Simulator (MSFS)</option>
                  <option value="FiveM">FiveM</option>
                  <option value="General">Geral / Studio</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-white/70 mb-1.5">
                  Tag
                </label>
                <select
                  value={postForm.tag}
                  onChange={(e) =>
                    setPostForm({ ...postForm, tag: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm text-white bg-[#222] border border-white/10 outline-none focus:border-[#f97316]"
                >
                  <option value="Devlog">Devlog</option>
                  <option value="Release">Release</option>
                  <option value="Update">Update</option>
                  <option value="Showcase">Showcase</option>
                  <option value="Announcement">Announcement</option>
                </select>
              </div>

              <div className="flex items-end pb-2">
                <label className="flex items-center gap-2 text-xs font-bold text-white/80 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={postForm.pinned}
                    onChange={(e) =>
                      setPostForm({ ...postForm, pinned: e.target.checked })
                    }
                    className="w-4 h-4 accent-[#f97316]"
                  />
                  <Pin size={14} className="text-[#f97316]" />
                  <span>{isPt ? "Fixar no topo" : "Pin to top"}</span>
                </label>
              </div>
            </div>

            <AdminImageUploader
              label={
                isPt
                  ? "Imagem de Capa da Postagem (Opcional)"
                  : "Post Cover Image (Optional)"
              }
              value={postForm.coverImage}
              onChange={(url) =>
                setPostForm((prev) => ({ ...prev, coverImage: url }))
              }
              folder="forum-posts"
              isPt={isPt}
              storageActive={storageActive}
              onNotify={notify}
            />

            <div>
              <label className="block text-xs font-bold text-white/70 mb-1.5">
                {isPt ? "Vídeo do YouTube (URL opcional)" : "YouTube Video URL (optional)"}
              </label>
              <input
                type="text"
                placeholder="https://www.youtube.com/watch?v=..."
                value={postForm.youtubeUrl}
                onChange={(e) =>
                  setPostForm({ ...postForm, youtubeUrl: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl text-sm text-white bg-white/5 border border-white/10 outline-none focus:border-[#f97316]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-white/70 mb-1.5">
                {isPt
                  ? "Conteúdo em Português * (aceita HTML)"
                  : "Content in Portuguese * (HTML supported)"}
              </label>
              <textarea
                rows={5}
                required
                placeholder="<p>Escreva as novidades do desenvolvimento...</p>"
                value={postForm.contentPt}
                onChange={(e) =>
                  setPostForm({ ...postForm, contentPt: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl text-sm text-white bg-white/5 border border-white/10 outline-none focus:border-[#f97316]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-white/70 mb-1.5">
                {isPt
                  ? "Conteúdo em Inglês (Opcional — usa o em PT se vazio)"
                  : "Content in English (Optional)"}
              </label>
              <textarea
                rows={4}
                placeholder="<p>Write the development update in English...</p>"
                value={postForm.contentEn}
                onChange={(e) =>
                  setPostForm({ ...postForm, contentEn: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl text-sm text-white bg-white/5 border border-white/10 outline-none focus:border-[#f97316]"
              />
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="w-full py-3.5 rounded-xl text-sm font-bold text-white flex items-center justify-center gap-2 transition-all hover:brightness-110 disabled:opacity-50 cursor-pointer"
              style={{ background: "#f97316" }}
            >
              <Plus size={16} />
              {isPending
                ? isPt
                  ? "Publicando..."
                  : "Publishing..."
                : postForm.id
                ? isPt
                  ? "Atualizar Postagem"
                  : "Update Post"
                : isPt
                ? "Publicar no Fórum"
                : "Publish to Forum"}
            </button>
          </form>

          {/* Existing Forum Posts List */}
          <div
            className="rounded-2xl p-6 flex flex-col gap-4"
            style={{
              background: "#191919",
              border: "1px solid rgba(255,255,255,0.07)",
            }}
          >
            <h3 className="text-base font-bold text-white">
              {isPt ? "Postagens no Fórum" : "Forum Posts"}
            </h3>

            <div className="flex flex-col gap-3">
              {posts.map((post) => (
                <div
                  key={post.id}
                  className="p-3.5 rounded-xl bg-black/30 border border-white/10 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white truncate">
                      {post.title}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-orange-500/20 text-orange-400">
                        {post.game}
                      </span>
                      <span className="text-[10px] text-white/45">
                        {post.tag}
                      </span>
                      {post.pinned && (
                        <span className="text-[10px] text-orange-400 font-bold">
                          • Fixado
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <Link
                      href={`/${lang}/forum`}
                      className="p-2 rounded-lg text-white/50 hover:text-white hover:bg-white/10"
                      title={isPt ? "Ver no Fórum" : "View in Forum"}
                    >
                      <ExternalLink size={14} />
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleEditPost(post)}
                      className="p-2 rounded-lg text-white/50 hover:text-orange-400 hover:bg-white/10 cursor-pointer"
                      title={isPt ? "Editar" : "Edit"}
                    >
                      <Edit3 size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeletePost(post.id)}
                      className="p-2 rounded-lg text-white/50 hover:text-red-400 hover:bg-white/10 cursor-pointer"
                      title={isPt ? "Excluir" : "Delete"}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
