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
  Star,
  CheckCircle2,
  XCircle,
  Clock,
  MessageSquare,
  Gamepad2,
  Send,
  Reply,
  History,
} from "lucide-react";
import { assetPath } from "@/lib/base-path";
import {
  getMsfsProducts,
  getForumPosts,
  saveMsfsProduct,
  deleteMsfsProduct,
  saveForumPost,
  deleteForumPost,
  deleteForumComment,
  getAllProductReviews,
  moderateProductReview,
  replyToProductReview,
  moderateReviewReply,
  deleteReviewReply,
  deleteProductReview,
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
  fileSize: "",
  version: "1.0.0",
  versions: [],
  marketplaceSearch: "New Age Studios",
  image: "",
  galleryUrls: "",
  youtubeUrl: "",
  descriptionPt: "",
  descriptionEn: "",
};

const EMPTY_VERSION_DRAFT = {
  version: "",
  date: new Date().toISOString().slice(0, 10),
  changelog: "",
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
  const [activeTab, setActiveTab] = useState("msfs"); // "msfs" | "forum" | "reviews"
  const [products, setProducts] = useState(initialProducts);
  const [posts, setPosts] = useState(initialPosts);
  const [reviews, setReviews] = useState([]);
  const [moderationSection, setModerationSection] = useState("reviews"); // "reviews" | "forum_comments"
  const [reviewStatusFilter, setReviewStatusFilter] = useState("pending"); // "pending" | "approved" | "rejected" | "all"
  const [reviewTypeFilter, setReviewTypeFilter] = useState("all"); // "all" | "msfs" | "fivem"
  const [replyDrafts, setReplyDrafts] = useState({});
  const [openReplyId, setOpenReplyId] = useState("");
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT);
  const [versionDraft, setVersionDraft] = useState(EMPTY_VERSION_DRAFT);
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

    getAllProductReviews()
      .then((items) => {
        if (Array.isArray(items)) setReviews(items);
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
      fileSize: prod.fileSize || "",
      version:
        prod.version ||
        (Array.isArray(prod.versions) && prod.versions[0]?.version) ||
        "",
      versions: Array.isArray(prod.versions) ? prod.versions : [],
      marketplaceSearch: prod.marketplaceSearch || "New Age Studios",
      image: prod.image || "",
      galleryUrls: extraMedia,
      youtubeUrl: prod.youtubeUrl || "",
      descriptionPt: ptDesc,
      descriptionEn: enDesc,
    });
    setVersionDraft({
      version: "",
      date: new Date().toISOString().slice(0, 10),
      changelog: "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleAddVersionEntry = () => {
    const ver = versionDraft.version.trim();
    const log = versionDraft.changelog.trim();
    if (!ver || !log) return;

    const newEntry = {
      id: `ver-${Date.now()}`,
      version: ver,
      date: versionDraft.date || new Date().toISOString().slice(0, 10),
      changelog: log,
    };

    setProductForm((prev) => ({
      ...prev,
      version: ver,
      versions: [newEntry, ...(prev.versions || [])],
    }));

    setVersionDraft({
      version: "",
      date: new Date().toISOString().slice(0, 10),
      changelog: "",
    });
  };

  const handleRemoveVersionEntry = (versionId) => {
    setProductForm((prev) => {
      const next = (prev.versions || []).filter((v) => v.id !== versionId);
      return {
        ...prev,
        versions: next,
        version: next[0]?.version || prev.version,
      };
    });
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

  // ==========================================
  // HANDLERS: MODERATION (REVIEWS & FORUM COMMENTS)
  // ==========================================
  const handleModerateReview = (reviewId, nextStatus) => {
    startTransition(async () => {
      await moderateProductReview(reviewId, nextStatus);
      setReviews((prev) =>
        prev.map((r) => (r.id === reviewId ? { ...r, status: nextStatus } : r))
      );
      notify(
        nextStatus === "approved"
          ? isPt
            ? "Avaliação aprovada e publicada!"
            : "Review approved and published!"
          : isPt
          ? "Avaliação reprovada / ocultada."
          : "Review rejected / hidden."
      );
    });
  };

  const handleDeleteReview = (reviewId) => {
    if (
      !confirm(
        isPt
          ? "Excluir permanentemente esta avaliação?"
          : "Permanently delete this review?"
      )
    )
      return;

    startTransition(async () => {
      await deleteProductReview(reviewId);
      setReviews((prev) => prev.filter((r) => r.id !== reviewId));
      notify(isPt ? "Avaliação excluída." : "Review deleted.");
    });
  };

  const handleSaveReviewReply = (reviewId) => {
    const content = (replyDrafts[reviewId] || "").trim();
    startTransition(async () => {
      const savedReply = await replyToProductReview(reviewId, {
        authorName: "New Age Studios",
        authorAvatar: "/na-studios.svg",
        content,
      });
      setReviews((prev) =>
        prev.map((r) =>
          r.id === reviewId ? { ...r, adminReply: savedReply } : r
        )
      );
      setOpenReplyId("");
      notify(
        savedReply
          ? isPt
            ? "Resposta oficial publicada!"
            : "Official reply published!"
          : isPt
          ? "Resposta removida."
          : "Reply removed."
      );
    });
  };

  const handleDeleteForumComment = (postId, commentId) => {
    if (
      !confirm(
        isPt
          ? "Excluir este comentário do Fórum?"
          : "Delete this Forum comment?"
      )
    )
      return;

    startTransition(async () => {
      const updated = await deleteForumComment(postId, commentId);
      if (updated) {
        setPosts((prev) => prev.map((p) => (p.id === postId ? updated : p)));
      }
      notify(isPt ? "Comentário removido do Fórum." : "Forum comment removed.");
    });
  };

  const handleModerateUserReply = (reviewId, replyId, nextStatus) => {
    startTransition(async () => {
      const updatedReplies = await moderateReviewReply(
        reviewId,
        replyId,
        nextStatus
      );
      if (updatedReplies) {
        setReviews((prev) =>
          prev.map((r) =>
            r.id === reviewId ? { ...r, replies: updatedReplies } : r
          )
        );
      }
      notify(
        nextStatus === "approved"
          ? isPt
            ? "Resposta aprovada e publicada!"
            : "Reply approved and published!"
          : isPt
          ? "Resposta ocultada."
          : "Reply hidden."
      );
    });
  };

  const handleDeleteUserReply = (reviewId, replyId) => {
    if (
      !confirm(
        isPt
          ? "Excluir permanentemente esta resposta?"
          : "Permanently delete this reply?"
      )
    )
      return;

    startTransition(async () => {
      const updatedReplies = await deleteReviewReply(reviewId, replyId);
      if (updatedReplies) {
        setReviews((prev) =>
          prev.map((r) =>
            r.id === reviewId ? { ...r, replies: updatedReplies } : r
          )
        );
      }
      notify(isPt ? "Resposta excluída." : "Reply deleted.");
    });
  };

  const pendingUserRepliesCount = reviews.reduce(
    (acc, r) =>
      acc + (r.replies || []).filter((rep) => rep.status === "pending").length,
    0
  );
  const pendingReviewsCount =
    reviews.filter((r) => r.status === "pending").length +
    pendingUserRepliesCount;
  const totalForumComments = posts.reduce(
    (acc, p) => acc + (p.comments?.length || 0),
    0
  );
  const filteredReviews = reviews.filter((r) => {
    const hasPendingReply = (r.replies || []).some(
      (rep) => rep.status === "pending"
    );
    const statusOk =
      reviewStatusFilter === "all" ||
      (reviewStatusFilter === "pending"
        ? r.status === "pending" || hasPendingReply
        : r.status === reviewStatusFilter);
    const typeOk =
      reviewTypeFilter === "all" || r.productType === reviewTypeFilter;
    return statusOk && typeOk;
  });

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
      <div className="flex flex-wrap gap-3 mb-8">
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

        <button
          type="button"
          onClick={() => setActiveTab("reviews")}
          className="px-5 py-3 rounded-xl text-sm font-bold flex items-center gap-2 transition-all cursor-pointer"
          style={{
            background:
              activeTab === "reviews" ? "#f97316" : "rgba(255,255,255,0.05)",
            color: "#ffffff",
            border: "1px solid rgba(255,255,255,0.1)",
          }}
        >
          <Star size={16} />
          {isPt ? "Moderação & Avaliações" : "Moderation & Reviews"}
          {pendingReviewsCount > 0 && (
            <span
              className="text-[11px] font-extrabold px-2 py-0.5 rounded-full"
              style={{
                background:
                  activeTab === "reviews"
                    ? "rgba(0,0,0,0.3)"
                    : "rgba(249,115,22,0.22)",
                color: activeTab === "reviews" ? "#ffffff" : "#fb923c",
              }}
            >
              {pendingReviewsCount}
            </span>
          )}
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
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-green-400 mb-1.5">
                      {isPt
                        ? "Link de Download *"
                        : "Download URL *"}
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
                  <div>
                    <label className="block text-xs font-bold text-white/70 mb-1.5">
                      {isPt
                        ? "Tamanho do Arquivo (ex: 1.45 GB)"
                        : "File Size (e.g. 1.45 GB)"}
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: 320 MB ou 1.45 GB"
                      value={productForm.fileSize}
                      onChange={(e) =>
                        setProductForm({
                          ...productForm,
                          fileSize: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl text-sm text-white bg-white/5 border border-white/10 outline-none focus:border-[#f97316]"
                    />
                  </div>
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

            {/* Version History / Release Notes Editor */}
            <div className="rounded-xl p-4 sm:p-5 bg-black/30 border border-white/10 flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <History size={15} className="text-[#f97316]" />
                  <h3 className="text-sm font-extrabold text-white">
                    {isPt
                      ? "Notas de Atualização / Nova Versão"
                      : "Release Notes / Version History"}
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  <label className="text-[11px] font-bold text-white/55">
                    {isPt ? "Versão atual:" : "Current:"}
                  </label>
                  <input
                    type="text"
                    placeholder="v1.0.0"
                    value={productForm.version}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        version: e.target.value,
                      })
                    }
                    className="w-24 px-2.5 py-1 rounded-lg text-xs font-mono text-white bg-white/5 border border-white/10 outline-none focus:border-[#f97316]"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-white/60 mb-1">
                    {isPt ? "Nova versão (ex: v1.1.0)" : "New version (e.g. v1.1.0)"}
                  </label>
                  <input
                    type="text"
                    placeholder="v1.0.0"
                    value={versionDraft.version}
                    onChange={(e) =>
                      setVersionDraft((prev) => ({
                        ...prev,
                        version: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 rounded-lg text-xs font-mono text-white bg-white/5 border border-white/10 outline-none focus:border-[#f97316]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-white/60 mb-1">
                    {isPt ? "Data da versão" : "Release date"}
                  </label>
                  <input
                    type="date"
                    value={versionDraft.date}
                    onChange={(e) =>
                      setVersionDraft((prev) => ({
                        ...prev,
                        date: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 rounded-lg text-xs text-white bg-white/5 border border-white/10 outline-none focus:border-[#f97316]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-white/60 mb-1">
                  {isPt
                    ? "Changelog / Notas desta atualização"
                    : "Changelog / Release notes"}
                </label>
                <textarea
                  rows={3}
                  placeholder={
                    isPt
                      ? "Ex:\nMelhorias Gerais\n- Texturas PBR atualizadas para MSFS 2024\n- Correção de iluminação noturna na pista"
                      : "E.g.:\nGeneral Improvements\n- Updated PBR textures for MSFS 2024\n- Fixed runway night lighting"
                  }
                  value={versionDraft.changelog}
                  onChange={(e) =>
                    setVersionDraft((prev) => ({
                      ...prev,
                      changelog: e.target.value,
                    }))
                  }
                  className="w-full px-3 py-2 rounded-lg text-xs text-white bg-white/5 border border-white/10 outline-none focus:border-[#f97316]"
                />
              </div>

              <button
                type="button"
                onClick={handleAddVersionEntry}
                disabled={
                  !versionDraft.version.trim() || !versionDraft.changelog.trim()
                }
                className="self-start inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-white/10 hover:bg-[#f97316] transition-colors disabled:opacity-35 cursor-pointer"
              >
                <Plus size={14} />
                {isPt ? "Adicionar Nova Versão" : "Add New Version"}
              </button>

              {(productForm.versions || []).length > 0 && (
                <div className="flex flex-col gap-2 pt-2 border-t border-white/10">
                  <p className="text-[11px] font-bold text-white/50">
                    {isPt
                      ? `Versões registradas (${productForm.versions.length})`
                      : `Recorded versions (${productForm.versions.length})`}
                  </p>
                  {productForm.versions.map((v, idx) => (
                    <div
                      key={v.id}
                      className="p-3 rounded-xl bg-white/[0.03] border border-white/10 flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <span className="font-mono text-xs font-bold text-white px-2 py-0.5 rounded bg-black/50 border border-white/10">
                            {v.version}
                          </span>
                          {idx === 0 && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-400">
                              {isPt ? "Atual" : "Current"}
                            </span>
                          )}
                          <span className="text-[11px] text-white/40">
                            {v.date}
                          </span>
                        </div>
                        <p className="text-xs text-white/65 whitespace-pre-line line-clamp-3 break-words [overflow-wrap:anywhere]">
                          {v.changelog}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveVersionEntry(v.id)}
                        className="p-1.5 rounded-lg text-white/40 hover:text-red-400 hover:bg-white/5 cursor-pointer shrink-0"
                        title={isPt ? "Remover versão" : "Remove version"}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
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

            {/* Version History / Release Notes Editor */}
            <div className="rounded-xl p-4 sm:p-5 bg-black/30 border border-white/10 flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <History size={15} className="text-[#f97316]" />
                  <h3 className="text-sm font-extrabold text-white">
                    {isPt
                      ? "Notas de Atualização / Nova Versão"
                      : "Release Notes / Version History"}
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  <label className="text-[11px] font-bold text-white/55">
                    {isPt ? "Versão atual:" : "Current:"}
                  </label>
                  <input
                    type="text"
                    placeholder="v1.0.0"
                    value={productForm.version}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        version: e.target.value,
                      })
                    }
                    className="w-24 px-2.5 py-1 rounded-lg text-xs font-mono text-white bg-white/5 border border-white/10 outline-none focus:border-[#f97316]"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-white/60 mb-1">
                    {isPt ? "Nova versão (ex: v1.1.0)" : "New version (e.g. v1.1.0)"}
                  </label>
                  <input
                    type="text"
                    placeholder="v1.0.0"
                    value={versionDraft.version}
                    onChange={(e) =>
                      setVersionDraft((prev) => ({
                        ...prev,
                        version: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 rounded-lg text-xs font-mono text-white bg-white/5 border border-white/10 outline-none focus:border-[#f97316]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-white/60 mb-1">
                    {isPt ? "Data da versão" : "Release date"}
                  </label>
                  <input
                    type="date"
                    value={versionDraft.date}
                    onChange={(e) =>
                      setVersionDraft((prev) => ({
                        ...prev,
                        date: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 rounded-lg text-xs text-white bg-white/5 border border-white/10 outline-none focus:border-[#f97316]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-white/60 mb-1">
                  {isPt
                    ? "Changelog / Notas desta atualização"
                    : "Changelog / Release notes"}
                </label>
                <textarea
                  rows={3}
                  placeholder={
                    isPt
                      ? "Ex:\nMelhorias Gerais\n- Texturas PBR atualizadas para MSFS 2024\n- Correção de iluminação noturna na pista"
                      : "E.g.:\nGeneral Improvements\n- Updated PBR textures for MSFS 2024\n- Fixed runway night lighting"
                  }
                  value={versionDraft.changelog}
                  onChange={(e) =>
                    setVersionDraft((prev) => ({
                      ...prev,
                      changelog: e.target.value,
                    }))
                  }
                  className="w-full px-3 py-2 rounded-lg text-xs text-white bg-white/5 border border-white/10 outline-none focus:border-[#f97316]"
                />
              </div>

              <button
                type="button"
                onClick={handleAddVersionEntry}
                disabled={
                  !versionDraft.version.trim() || !versionDraft.changelog.trim()
                }
                className="self-start inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-white/10 hover:bg-[#f97316] transition-colors disabled:opacity-35 cursor-pointer"
              >
                <Plus size={14} />
                {isPt ? "Adicionar Nova Versão" : "Add New Version"}
              </button>

              {(productForm.versions || []).length > 0 && (
                <div className="flex flex-col gap-2 pt-2 border-t border-white/10">
                  <p className="text-[11px] font-bold text-white/50">
                    {isPt
                      ? `Versões registradas (${productForm.versions.length})`
                      : `Recorded versions (${productForm.versions.length})`}
                  </p>
                  {productForm.versions.map((v, idx) => (
                    <div
                      key={v.id}
                      className="p-3 rounded-xl bg-white/[0.03] border border-white/10 flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <span className="font-mono text-xs font-bold text-white px-2 py-0.5 rounded bg-black/50 border border-white/10">
                            {v.version}
                          </span>
                          {idx === 0 && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-400">
                              {isPt ? "Atual" : "Current"}
                            </span>
                          )}
                          <span className="text-[11px] text-white/40">
                            {v.date}
                          </span>
                        </div>
                        <p className="text-xs text-white/65 whitespace-pre-line line-clamp-3 break-words [overflow-wrap:anywhere]">
                          {v.changelog}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveVersionEntry(v.id)}
                        className="p-1.5 rounded-lg text-white/40 hover:text-red-400 hover:bg-white/5 cursor-pointer shrink-0"
                        title={isPt ? "Remover versão" : "Remove version"}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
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

      {/* TAB 3: MODERATION (PRODUCT REVIEWS & FORUM COMMENTS) */}
      {activeTab === "reviews" && (
        <div className="flex flex-col gap-6">
          {/* Sub-section switch */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setModerationSection("reviews")}
                className="px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer transition-all"
                style={{
                  background:
                    moderationSection === "reviews"
                      ? "rgba(249,115,22,0.16)"
                      : "rgba(255,255,255,0.04)",
                  color:
                    moderationSection === "reviews"
                      ? "#f97316"
                      : "rgba(255,255,255,0.6)",
                  border: `1px solid ${
                    moderationSection === "reviews"
                      ? "rgba(249,115,22,0.35)"
                      : "rgba(255,255,255,0.08)"
                  }`,
                }}
              >
                <Star size={14} />
                {isPt
                  ? `Avaliações de Produtos (${reviews.length})`
                  : `Product Reviews (${reviews.length})`}
              </button>

              <button
                type="button"
                onClick={() => setModerationSection("forum_comments")}
                className="px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer transition-all"
                style={{
                  background:
                    moderationSection === "forum_comments"
                      ? "rgba(249,115,22,0.16)"
                      : "rgba(255,255,255,0.04)",
                  color:
                    moderationSection === "forum_comments"
                      ? "#f97316"
                      : "rgba(255,255,255,0.6)",
                  border: `1px solid ${
                    moderationSection === "forum_comments"
                      ? "rgba(249,115,22,0.35)"
                      : "rgba(255,255,255,0.08)"
                  }`,
                }}
              >
                <MessageSquare size={14} />
                {isPt
                  ? `Comentários do Fórum (${totalForumComments})`
                  : `Forum Comments (${totalForumComments})`}
              </button>
            </div>

            {moderationSection === "reviews" && (
              <div className="flex flex-wrap items-center gap-2">
                {[
                  { id: "pending", pt: "Pendentes", en: "Pending" },
                  { id: "approved", pt: "Aprovadas", en: "Approved" },
                  { id: "rejected", pt: "Reprovadas", en: "Rejected" },
                  { id: "all", pt: "Todas", en: "All" },
                ].map((st) => {
                  const count =
                    st.id === "all"
                      ? reviews.length
                      : reviews.filter((r) => r.status === st.id).length;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setReviewStatusFilter(st.id)}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all"
                      style={{
                        background:
                          reviewStatusFilter === st.id
                            ? "rgba(255,255,255,0.14)"
                            : "rgba(255,255,255,0.03)",
                        color:
                          reviewStatusFilter === st.id
                            ? "#ffffff"
                            : "rgba(255,255,255,0.5)",
                        border: "1px solid rgba(255,255,255,0.08)",
                      }}
                    >
                      {isPt ? st.pt : st.en} ({count})
                    </button>
                  );
                })}

                <select
                  value={reviewTypeFilter}
                  onChange={(e) => setReviewTypeFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-[#222] border border-white/10 outline-none"
                >
                  <option value="all">{isPt ? "MSFS + FiveM" : "All platforms"}</option>
                  <option value="msfs">Flight Simulator</option>
                  <option value="fivem">FiveM</option>
                </select>
              </div>
            )}
          </div>

          {/* Product Reviews Moderation List */}
          {moderationSection === "reviews" && (
            <div className="flex flex-col gap-4">
              {filteredReviews.length === 0 ? (
                <div
                  className="rounded-2xl p-10 text-center text-sm text-white/40"
                  style={{
                    background: "#191919",
                    border: "1px solid rgba(255,255,255,0.07)",
                  }}
                >
                  {isPt
                    ? "Nenhuma avaliação encontrada neste filtro."
                    : "No reviews found for this filter."}
                </div>
              ) : (
                filteredReviews.map((rev) => {
                  const productHref =
                    rev.productType === "fivem"
                      ? `/${lang}/scripts/view/?id=${encodeURIComponent(rev.productId)}`
                      : `/${lang}/flight-simulator/view/?id=${encodeURIComponent(rev.productId)}`;

                  const statusStyles =
                    rev.status === "approved"
                      ? {
                          bg: "rgba(34,197,94,0.14)",
                          color: "#4ade80",
                          border: "rgba(34,197,94,0.3)",
                          label: isPt ? "Aprovada" : "Approved",
                        }
                      : rev.status === "rejected"
                      ? {
                          bg: "rgba(239,68,68,0.14)",
                          color: "#f87171",
                          border: "rgba(239,68,68,0.3)",
                          label: isPt ? "Reprovada" : "Rejected",
                        }
                      : {
                          bg: "rgba(249,115,22,0.16)",
                          color: "#fb923c",
                          border: "rgba(249,115,22,0.35)",
                          label: isPt ? "Pendente" : "Pending",
                        };

                  return (
                    <div
                      key={rev.id}
                      className="rounded-2xl p-5 flex flex-col gap-4"
                      style={{
                        background: "#191919",
                        border: `1px solid ${
                          rev.status === "pending"
                            ? "rgba(249,115,22,0.3)"
                            : "rgba(255,255,255,0.07)"
                        }`,
                      }}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          {rev.authorAvatar ? (
                            <img
                              src={rev.authorAvatar}
                              alt={rev.authorName}
                              className="w-9 h-9 rounded-full object-cover border border-white/15 shrink-0"
                            />
                          ) : (
                            <div className="w-9 h-9 rounded-full bg-orange-500/20 text-orange-400 text-xs font-bold flex items-center justify-center shrink-0">
                              {(rev.authorName || "U").charAt(0).toUpperCase()}
                            </div>
                          )}

                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-sm font-bold text-white">
                                {rev.authorName}
                              </span>
                              {rev.category && (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/10 text-white/75">
                                  {rev.category}
                                </span>
                              )}
                              {Number(rev.rating) > 0 ? (
                                <div className="inline-flex items-center gap-0.5">
                                  {[1, 2, 3, 4, 5].map((n) => (
                                    <Star
                                      key={n}
                                      size={13}
                                      className={
                                        n <= rev.rating
                                          ? "text-[#facc15]"
                                          : "text-white/15"
                                      }
                                      fill={n <= rev.rating ? "#facc15" : "none"}
                                    />
                                  ))}
                                </div>
                              ) : (
                                <span className="text-[10px] text-white/40">
                                  {isPt ? "(sem estrelas)" : "(no rating)"}
                                </span>
                              )}
                              <span className="text-[11px] text-white/35">
                                {rev.createdAt
                                  ? new Date(rev.createdAt).toLocaleString(
                                      isPt ? "pt-BR" : "en-US"
                                    )
                                  : ""}
                              </span>
                            </div>

                            <div className="flex items-center gap-2 mt-1 flex-wrap">
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-white/10 text-white/80">
                                {rev.productType === "fivem" ? (
                                  <Gamepad2 size={10} />
                                ) : (
                                  <Plane size={10} />
                                )}
                                {rev.productType === "fivem" ? "FiveM" : "MSFS"}
                              </span>
                              <Link
                                href={productHref}
                                target="_blank"
                                className="text-xs font-semibold text-orange-400 hover:underline inline-flex items-center gap-1 truncate max-w-[300px]"
                              >
                                {rev.productName || rev.productId}
                                <ExternalLink size={11} />
                              </Link>
                            </div>
                          </div>
                        </div>

                        <span
                          className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full self-start sm:self-center shrink-0"
                          style={{
                            background: statusStyles.bg,
                            color: statusStyles.color,
                            border: `1px solid ${statusStyles.border}`,
                          }}
                        >
                          {rev.status === "pending" && <Clock size={12} />}
                          {rev.status === "approved" && (
                            <CheckCircle2 size={12} />
                          )}
                          {rev.status === "rejected" && <XCircle size={12} />}
                          {statusStyles.label}
                        </span>
                      </div>

                      <p className="text-sm text-white/80 leading-relaxed whitespace-pre-line break-words [overflow-wrap:anywhere] bg-black/30 p-4 rounded-xl border border-white/5">
                        {rev.comment}
                      </p>

                      {rev.photoUrl && (
                        <a
                          href={rev.photoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block w-fit"
                        >
                          <img
                            src={rev.photoUrl}
                            alt="User attachment"
                            className="max-h-40 rounded-xl border border-white/10 object-cover"
                          />
                        </a>
                      )}

                      {rev.adminReply?.content && openReplyId !== rev.id && (
                        <div className="pl-4 border-l-2 border-[#f97316]/50 text-xs text-white/75">
                          <span className="font-bold text-orange-400">
                            {rev.adminReply.authorName || "New Age Studios"}:
                          </span>{" "}
                          <span className="break-words [overflow-wrap:anywhere]">
                            {rev.adminReply.content}
                          </span>
                        </div>
                      )}

                      {/* User Replies Moderation List */}
                      {Array.isArray(rev.replies) && rev.replies.length > 0 && (
                        <div className="pl-4 border-l-2 border-white/15 flex flex-col gap-2.5">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-white/45">
                            {isPt
                              ? `Respostas de usuários (${rev.replies.length})`
                              : `User replies (${rev.replies.length})`}
                          </p>
                          {rev.replies.map((rep) => (
                            <div
                              key={rep.id}
                              className="p-3 rounded-xl bg-black/30 border flex flex-col gap-2"
                              style={{
                                borderColor:
                                  rep.status === "pending"
                                    ? "rgba(249,115,22,0.35)"
                                    : "rgba(255,255,255,0.07)",
                              }}
                            >
                              <div className="flex items-center justify-between gap-2 flex-wrap">
                                <div className="flex items-center gap-2">
                                  <span className="text-xs font-bold text-white">
                                    {rep.authorName}
                                  </span>
                                  <span
                                    className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                                    style={
                                      rep.status === "approved"
                                        ? {
                                            background: "rgba(34,197,94,0.14)",
                                            color: "#4ade80",
                                          }
                                        : rep.status === "rejected"
                                        ? {
                                            background: "rgba(239,68,68,0.14)",
                                            color: "#f87171",
                                          }
                                        : {
                                            background: "rgba(249,115,22,0.16)",
                                            color: "#fb923c",
                                          }
                                    }
                                  >
                                    {rep.status === "approved"
                                      ? isPt
                                        ? "Aprovada"
                                        : "Approved"
                                      : rep.status === "rejected"
                                      ? isPt
                                        ? "Ocultada"
                                        : "Hidden"
                                      : isPt
                                      ? "Pendente"
                                      : "Pending"}
                                  </span>
                                </div>

                                <div className="flex items-center gap-1.5">
                                  {rep.status !== "approved" && (
                                    <button
                                      type="button"
                                      disabled={isPending}
                                      onClick={() =>
                                        handleModerateUserReply(
                                          rev.id,
                                          rep.id,
                                          "approved"
                                        )
                                      }
                                      className="px-2.5 py-1 rounded-lg text-[11px] font-bold text-green-300 bg-green-500/15 hover:bg-green-500/25 cursor-pointer"
                                    >
                                      {isPt ? "Aprovar" : "Approve"}
                                    </button>
                                  )}
                                  {rep.status !== "rejected" && (
                                    <button
                                      type="button"
                                      disabled={isPending}
                                      onClick={() =>
                                        handleModerateUserReply(
                                          rev.id,
                                          rep.id,
                                          "rejected"
                                        )
                                      }
                                      className="px-2.5 py-1 rounded-lg text-[11px] font-bold text-orange-300 bg-orange-500/15 hover:bg-orange-500/25 cursor-pointer"
                                    >
                                      {isPt ? "Ocultar" : "Hide"}
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    disabled={isPending}
                                    onClick={() =>
                                      handleDeleteUserReply(rev.id, rep.id)
                                    }
                                    className="px-2 py-1 rounded-lg text-[11px] font-bold text-red-400 bg-red-500/10 hover:bg-red-500/20 cursor-pointer"
                                  >
                                    {isPt ? "Excluir" : "Delete"}
                                  </button>
                                </div>
                              </div>
                              <p className="text-xs text-white/75 whitespace-pre-line break-words [overflow-wrap:anywhere]">
                                {rep.content}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}

                      {openReplyId === rev.id && (
                        <div className="flex flex-col gap-2 p-3.5 rounded-xl bg-black/30 border border-white/10">
                          <textarea
                            rows={2}
                            maxLength={2000}
                            placeholder={
                              isPt
                                ? "Escreva a resposta oficial da New Age Studios (deixe vazio para remover)..."
                                : "Write an official New Age Studios reply (leave empty to remove)..."
                            }
                            value={replyDrafts[rev.id] ?? ""}
                            onChange={(e) =>
                              setReplyDrafts((prev) => ({
                                ...prev,
                                [rev.id]: e.target.value,
                              }))
                            }
                            className="w-full px-3 py-2 rounded-lg text-xs sm:text-sm text-white bg-white/5 border border-white/10 outline-none focus:border-[#f97316]"
                          />
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setOpenReplyId("")}
                              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white/55 hover:text-white cursor-pointer"
                            >
                              {isPt ? "Cancelar" : "Cancel"}
                            </button>
                            <button
                              type="button"
                              disabled={isPending}
                              onClick={() => handleSaveReviewReply(rev.id)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold text-white cursor-pointer disabled:opacity-40"
                              style={{ background: "#f97316" }}
                            >
                              <Send size={12} />
                              {isPt ? "Salvar Resposta" : "Save Reply"}
                            </button>
                          </div>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setReplyDrafts((prev) => ({
                              ...prev,
                              [rev.id]:
                                prev[rev.id] ?? rev.adminReply?.content ?? "",
                            }));
                            setOpenReplyId(
                              openReplyId === rev.id ? "" : rev.id
                            );
                          }}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-white/75 bg-white/[0.05] border border-white/10 hover:bg-white/10 transition-colors cursor-pointer"
                        >
                          <Reply size={14} />
                          {rev.adminReply?.content
                            ? isPt
                              ? "Editar resposta"
                              : "Edit reply"
                            : isPt
                            ? "Responder"
                            : "Reply"}
                        </button>
                        {rev.status !== "approved" && (
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() =>
                              handleModerateReview(rev.id, "approved")
                            }
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-green-300 bg-green-500/15 border border-green-500/30 hover:bg-green-500/25 transition-colors disabled:opacity-40 cursor-pointer"
                          >
                            <CheckCircle2 size={14} />
                            {isPt ? "Aprovar" : "Approve"}
                          </button>
                        )}
                        {rev.status !== "rejected" && (
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() =>
                              handleModerateReview(rev.id, "rejected")
                            }
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-orange-300 bg-orange-500/15 border border-orange-500/30 hover:bg-orange-500/25 transition-colors disabled:opacity-40 cursor-pointer"
                          >
                            <XCircle size={14} />
                            {isPt ? "Ocultar / Reprovar" : "Reject / Hide"}
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleDeleteReview(rev.id)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-red-400 bg-red-500/10 border border-red-500/25 hover:bg-red-500/20 transition-colors disabled:opacity-40 cursor-pointer"
                        >
                          <Trash2 size={14} />
                          {isPt ? "Excluir" : "Delete"}
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* Forum Comments Moderation List */}
          {moderationSection === "forum_comments" && (
            <div className="flex flex-col gap-4">
              {totalForumComments === 0 ? (
                <div
                  className="rounded-2xl p-10 text-center text-sm text-white/40"
                  style={{
                    background: "#191919",
                    border: "1px solid rgba(255,255,255,0.07)",
                  }}
                >
                  {isPt
                    ? "Nenhum comentário publicado no Fórum ainda."
                    : "No Forum comments yet."}
                </div>
              ) : (
                posts.flatMap((post) =>
                  (post.comments || []).map((c) => (
                    <div
                      key={`${post.id}-${c.id}`}
                      className="rounded-2xl p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                      style={{
                        background: "#191919",
                        border: "1px solid rgba(255,255,255,0.07)",
                      }}
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-2">
                          <span className="text-xs font-bold text-white">
                            {c.authorName}
                          </span>
                          <span className="text-[11px] text-white/35">•</span>
                          <span className="text-[11px] text-orange-400 font-semibold truncate max-w-[340px]">
                            {post.title}
                          </span>
                          <span className="text-[11px] text-white/35">
                            {c.createdAt
                              ? new Date(c.createdAt).toLocaleString(
                                  isPt ? "pt-BR" : "en-US"
                                )
                              : ""}
                          </span>
                        </div>
                        <p className="text-sm text-white/75 leading-relaxed whitespace-pre-line break-words [overflow-wrap:anywhere]">
                          {c.content}
                        </p>
                      </div>

                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleDeleteForumComment(post.id, c.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-red-400 bg-red-500/10 border border-red-500/25 hover:bg-red-500/20 transition-colors disabled:opacity-40 cursor-pointer shrink-0 self-start"
                      >
                        <Trash2 size={13} />
                        {isPt ? "Excluir" : "Delete"}
                      </button>
                    </div>
                  ))
                )
              )}
            </div>
          )}
        </div>
      )}
      </div>
    </div>
  );
}
