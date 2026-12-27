"use client";

import { useState, useRef, useTransition } from "react";
import {
  Star,
  Send,
  Lock,
  Clock,
  CheckCircle2,
  MessageSquare,
  Bug,
  HelpCircle,
  MessagesSquare,
  ImagePlus,
  X,
  Loader2,
  ShieldCheck,
  Reply,
} from "lucide-react";
import { submitProductReview, addUserReplyToReview } from "@/lib/store";
import { uploadImage, formatBytes } from "@/lib/upload";
import ClerkUserWidget, { useResolvedAuth } from "./ClerkUserWidget";

const CATEGORIES = [
  { id: "Feedback", pt: "Feedback", en: "Feedback", icon: MessageSquare },
  { id: "Review", pt: "Avaliação", en: "Review", icon: Star },
  { id: "Bug", pt: "Bug", en: "Bug", icon: Bug },
  { id: "Question", pt: "Dúvida", en: "Question", icon: HelpCircle },
  { id: "General", pt: "Geral", en: "General", icon: MessagesSquare },
];

function formatRelativeDate(isoDate, isPt) {
  if (!isoDate) return "";
  const date = new Date(isoDate);
  const diffSec = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (diffSec < 60) return isPt ? "agora" : "just now";
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return isPt ? `há ${mins} min` : `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return isPt ? `há ${hrs}h` : `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) {
    return isPt
      ? `há ${days} ${days === 1 ? "dia" : "dias"}`
      : `${days} ${days === 1 ? "day" : "days"} ago`;
  }
  const months = Math.floor(days / 30);
  if (months < 12) {
    return isPt
      ? `há ${months} ${months === 1 ? "mês" : "meses"}`
      : `${months} ${months === 1 ? "month" : "months"} ago`;
  }
  const years = Math.floor(months / 12);
  return isPt
    ? `há mais de ${years} ${years === 1 ? "ano" : "anos"}`
    : `over ${years} ${years === 1 ? "year" : "years"} ago`;
}

function getCategoryLabel(catId, isPt) {
  const found = CATEGORIES.find((c) => c.id === catId);
  if (!found) return catId || (isPt ? "Geral" : "General");
  return isPt ? found.pt : found.en;
}

export default function ProductReviewsSection({
  productId,
  productType = "msfs",
  productName = "",
  reviews = [],
  loading = false,
  onReviewAdded,
  onReplyAdded,
  lang = "pt-br",
}) {
  const isPt = lang === "pt-br";
  const auth = useResolvedAuth();
  const fileInputRef = useRef(null);

  const [category, setCategory] = useState("Feedback");
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [photoMeta, setPhotoMeta] = useState(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [lightboxSrc, setLightboxSrc] = useState("");

  // User reply state
  const [replyingToId, setReplyingToId] = useState("");
  const [replyDrafts, setReplyDrafts] = useState({});
  const [replyNoticeId, setReplyNoticeId] = useState("");
  const [replyError, setReplyError] = useState("");

  const [activeFilter, setActiveFilter] = useState("All");
  const [sortOrder, setSortOrder] = useState("newest"); // "newest" | "oldest"
  const [isPending, startTransition] = useTransition();

  const approvedReviews = (reviews || []).filter((r) => r.status === "approved");
  const ownPendingReviews = auth.isSignedIn
    ? (reviews || []).filter(
        (r) =>
          r.status === "pending" &&
          auth.userId &&
          r.authorId === auth.userId
      )
    : [];

  const filterList = (list) => {
    const filtered =
      activeFilter === "All"
        ? list
        : list.filter((r) => (r.category || (r.rating > 0 ? "Review" : "General")) === activeFilter);

    return [...filtered].sort((a, b) => {
      const da = new Date(a.createdAt || 0).getTime();
      const db = new Date(b.createdAt || 0).getTime();
      return sortOrder === "oldest" ? da - db : db - da;
    });
  };

  const visibleApproved = filterList(approvedReviews);
  const visiblePending = filterList(ownPendingReviews);
  const displayStarValue = hoverRating || rating;

  const handleSelectCategory = (catId) => {
    setCategory(catId);
    if (catId === "Review" && rating === 0) {
      setRating(5);
    }
  };

  const handleStarClick = (star) => {
    if (rating === star && category !== "Review") {
      setRating(0);
    } else {
      setRating(star);
    }
  };

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    setErrorMsg("");
    try {
      const res = await uploadImage(file, {
        folder: "review-photos",
        mode: "comment",
      });
      if (res?.url) {
        setPhotoUrl(res.url);
        setPhotoMeta({
          ext: res.ext || "webp",
          bytes: res.finalBytes || 0,
        });
      }
    } catch (err) {
      console.error(err);
      setErrorMsg(
        err?.message ||
          (isPt
            ? "Não foi possível processar a imagem. Envie 1 imagem de até 5 MB."
            : "Could not process the image. Max 1 image up to 5 MB.")
      );
    } finally {
      setUploadingPhoto(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleSubmitReply = (e, reviewId) => {
    e.preventDefault();
    const clean = (replyDrafts[reviewId] || "").trim();
    if (!clean || !auth.isSignedIn) return;
    setReplyError("");

    startTransition(async () => {
      try {
        const savedReply = await addUserReplyToReview(reviewId, {
          authorId: auth.userId || "user",
          authorName: auth.userName || "Community Member",
          authorAvatar: auth.userAvatar || "",
          content: clean,
        });
        if (onReplyAdded) onReplyAdded(reviewId, savedReply);
        setReplyDrafts((prev) => ({ ...prev, [reviewId]: "" }));
        setReplyingToId("");
        setReplyNoticeId(reviewId);
      } catch (err) {
        console.error(err);
        setReplyError(
          isPt
            ? "Não foi possível enviar sua resposta agora. Tente novamente."
            : "Could not post your reply right now. Please try again."
        );
      }
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const clean = comment.trim();
    if (!clean || !auth.isSignedIn) return;
    setErrorMsg("");

    startTransition(async () => {
      try {
        const saved = await submitProductReview({
          productId,
          productType,
          productName,
          category,
          rating,
          comment: clean,
          photoUrl,
          authorId: auth.userId || "user",
          authorName: auth.userName || "Community Member",
          authorAvatar: auth.userAvatar || "",
        });
        if (onReviewAdded) onReviewAdded(saved);
        setComment("");
        setRating(0);
        setPhotoUrl("");
        setPhotoMeta(null);
        setSubmittedNotice(true);
      } catch (err) {
        console.error(err);
        setErrorMsg(
          isPt
            ? "Não foi possível enviar seu comentário agora. Tente novamente."
            : "Could not submit your comment right now. Please try again."
        );
      }
    });
  };

  return (
    <div className="flex flex-col gap-5 w-full max-w-full">
      {/* CARD 1: POST A COMMENT COMPOSER */}
      <section
        className="rounded-2xl overflow-hidden"
        style={{
          background: "#191919",
          border: "1px solid rgba(255,255,255,0.08)",
        }}
      >
        {/* Top bar */}
        <div
          className="px-5 py-3.5 flex items-center justify-between gap-3 flex-wrap"
          style={{ borderBottom: "1px solid rgba(255,255,255,0.07)" }}
        >
          <h2
            className="text-base font-extrabold text-white"
            style={{ fontFamily: "'Barlow', sans-serif" }}
          >
            {isPt ? "Publicar Comentário" : "Post a Comment"}
          </h2>

          {auth.isSignedIn ? (
            <div className="flex items-center gap-2 text-xs text-white/55">
              <span>
                {isPt ? "Logado como" : "Signed in as"}{" "}
                <strong className="text-white/90">{auth.userName}</strong>
              </span>
              {auth.userAvatar ? (
                <img
                  src={auth.userAvatar}
                  alt={auth.userName}
                  className="w-6 h-6 rounded-full object-cover border border-white/15 shrink-0"
                />
              ) : (
                <div className="w-6 h-6 rounded-full bg-[#f97316] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                  {(auth.userName || "U").charAt(0).toUpperCase()}
                </div>
              )}
            </div>
          ) : (
            <span className="text-xs text-white/40 flex items-center gap-1.5">
              <Lock size={12} className="text-[#f97316]" />
              {isPt ? "Conta necessária para comentar" : "Account required to post"}
            </span>
          )}
        </div>

        {/* Body */}
        <div className="p-5">
          {submittedNotice && (
            <div
              className="mb-4 p-3.5 rounded-xl flex items-start gap-2.5 text-xs"
              style={{
                background: "rgba(34,197,94,0.12)",
                border: "1px solid rgba(34,197,94,0.28)",
                color: "#86efac",
              }}
            >
              <CheckCircle2 size={16} className="text-green-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-green-300">
                  {isPt
                    ? "Comentário enviado para moderação!"
                    : "Comment sent for moderation!"}
                </p>
                <p className="text-green-200/80 mt-0.5">
                  {isPt
                    ? "Assim que for aprovado pela equipe New Age Studios, ele aparecerá para toda a comunidade."
                    : "Once approved by the New Age Studios team, it will appear publicly for everyone."}
                </p>
              </div>
            </div>
          )}

          {auth.isSignedIn ? (
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              {/* Category Pills Row */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-white/50 mr-1">
                  {isPt
                    ? "Sobre o que é seu comentário?"
                    : "What is your comment about?"}
                </span>
                {CATEGORIES.map((cat) => {
                  const Icon = cat.icon;
                  const active = category === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handleSelectCategory(cat.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer"
                      style={{
                        background: active
                          ? "rgba(249,115,22,0.16)"
                          : "rgba(255,255,255,0.04)",
                        color: active ? "#fb923c" : "rgba(255,255,255,0.65)",
                        border: `1px solid ${
                          active
                            ? "rgba(249,115,22,0.4)"
                            : "rgba(255,255,255,0.09)"
                        }`,
                      }}
                    >
                      <Icon size={12} />
                      {isPt ? cat.pt : cat.en}
                    </button>
                  );
                })}
              </div>

              {/* Textarea */}
              <textarea
                rows={4}
                required
                maxLength={1500}
                placeholder={
                  isPt ? "Escreva um comentário..." : "Write a comment..."
                }
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="w-full px-4 py-3 rounded-xl text-sm text-white bg-[#141414] border border-white/10 outline-none focus:border-[#f97316] resize-y placeholder:text-white/30"
              />

              {/* Attached Photo Preview (strictly 1 lightweight WebP per comment) */}
              {photoUrl && (
                <div className="flex items-center gap-3">
                  <div className="relative inline-block w-fit">
                    <img
                      src={photoUrl}
                      alt="Attachment preview"
                      className="h-24 rounded-xl object-cover border border-white/15"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setPhotoUrl("");
                        setPhotoMeta(null);
                      }}
                      className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-black/90 text-white border border-white/20 flex items-center justify-center hover:bg-red-500 transition-colors cursor-pointer"
                      title={isPt ? "Remover foto" : "Remove photo"}
                    >
                      <X size={12} />
                    </button>
                  </div>
                  {photoMeta && (
                    <span className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-white/[0.05] border border-white/10 text-white/60">
                      1/1 · .{photoMeta.ext} ({formatBytes(photoMeta.bytes)})
                    </span>
                  )}
                </div>
              )}

              {errorMsg && <p className="text-xs text-red-400">{errorMsg}</p>}

              {/* Bottom Controls Row: Photo + Rating Pill + Post Button */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  {/* Photo upload button (strictly 1 lightweight image, max 5 MB -> WebP <= 115 KB) */}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handlePhotoChange}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={uploadingPhoto}
                    onClick={() => fileInputRef.current?.click()}
                    title={
                      isPt
                        ? "Máx. 1 imagem por comentário (até 5 MB, convertida para WebP leve)"
                        : "Max 1 image per comment (up to 5 MB, converted to lightweight WebP)"
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-white/70 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    {uploadingPhoto ? (
                      <Loader2 size={14} className="animate-spin text-[#f97316]" />
                    ) : (
                      <ImagePlus size={14} />
                    )}
                    {photoUrl
                      ? isPt
                        ? "Trocar foto (1/1)"
                        : "Replace photo (1/1)"
                      : isPt
                      ? "Foto (máx. 5 MB)"
                      : "Photo (max 5 MB)"}
                  </button>

                  {/* Rating pill */}
                  <div
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/[0.03] border border-white/10"
                    onMouseLeave={() => setHoverRating(0)}
                  >
                    <span className="text-[10px] font-bold uppercase tracking-wider text-white/45">
                      {isPt ? "Nota" : "Rating"}
                    </span>
                    <div className="inline-flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((star) => {
                        const filled = star <= displayStarValue;
                        return (
                          <button
                            key={star}
                            type="button"
                            onClick={() => handleStarClick(star)}
                            onMouseEnter={() => setHoverRating(star)}
                            aria-label={`${star} / 5`}
                            className="p-0.5 transition-transform hover:scale-110 cursor-pointer"
                          >
                            <Star
                              size={16}
                              className={
                                filled ? "text-[#facc15]" : "text-white/25"
                              }
                              fill={filled ? "#facc15" : "none"}
                            />
                          </button>
                        );
                      })}
                    </div>
                    {rating > 0 && (
                      <button
                        type="button"
                        onClick={() => setRating(0)}
                        className="text-white/35 hover:text-white transition-colors ml-0.5 cursor-pointer"
                        title={isPt ? "Limpar nota" : "Clear rating"}
                      >
                        <X size={12} />
                      </button>
                    )}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isPending || uploadingPhoto || !comment.trim()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white transition-all hover:brightness-110 disabled:opacity-45 cursor-pointer"
                  style={{ background: "#f97316" }}
                >
                  <Send size={14} />
                  {isPending
                    ? isPt
                      ? "Publicando..."
                      : "Posting..."
                    : isPt
                    ? "Publicar"
                    : "Post"}
                </button>
              </div>
            </form>
          ) : (
            <div
              className="p-4 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              style={{
                background: "rgba(255,255,255,0.03)",
                border: "1px dashed rgba(255,255,255,0.12)",
              }}
            >
              <p className="text-xs sm:text-sm text-white/60">
                {isPt
                  ? "Entre ou crie uma conta gratuita para comentar, enviar fotos ou avaliar de 1 a 5 estrelas."
                  : "Sign in or create a free account to post a comment, attach photos, or leave a 1–5 star review."}
              </p>
              <ClerkUserWidget
                lang={lang}
                label={isPt ? "Entrar / Criar conta" : "Sign In / Sign Up"}
              />
            </div>
          )}
        </div>
      </section>

      {/* CARD 2: COMMENTS LIST WITH CATEGORY FILTERS & NEWEST/OLDEST SORT */}
      <section
        className="rounded-2xl overflow-hidden"
        style={{
          background: "#191919",
          border: "1px solid rgba(255,255,255,0.08)",
        }}
      >
        {/* Header + Filter Pills */}
        <div
          className="px-5 py-4 flex flex-col gap-3.5"
          style={{ borderBottom: "1px solid rgba(255,255,255,0.07)" }}
        >
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2">
              <MessageSquare size={16} className="text-white/70" />
              <h3
                className="text-base font-extrabold text-white"
                style={{ fontFamily: "'Barlow', sans-serif" }}
              >
                {isPt ? "Comentários" : "Comments"}
              </h3>
              <span className="text-xs font-semibold text-white/40 tabular-nums">
                {approvedReviews.length}
              </span>
            </div>

            {/* Newest | Oldest Segmented Toggle */}
            <div
              className="inline-flex items-center p-0.5 rounded-lg"
              style={{
                background: "#141414",
                border: "1px solid rgba(255,255,255,0.08)",
              }}
            >
              <button
                type="button"
                onClick={() => setSortOrder("newest")}
                className="px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer"
                style={{
                  background:
                    sortOrder === "newest"
                      ? "rgba(255,255,255,0.1)"
                      : "transparent",
                  color:
                    sortOrder === "newest"
                      ? "#ffffff"
                      : "rgba(255,255,255,0.45)",
                }}
              >
                {isPt ? "Mais recentes" : "Newest"}
              </button>
              <button
                type="button"
                onClick={() => setSortOrder("oldest")}
                className="px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer"
                style={{
                  background:
                    sortOrder === "oldest"
                      ? "rgba(255,255,255,0.1)"
                      : "transparent",
                  color:
                    sortOrder === "oldest"
                      ? "#ffffff"
                      : "rgba(255,255,255,0.45)",
                }}
              >
                {isPt ? "Mais antigos" : "Oldest"}
              </button>
            </div>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveFilter("All")}
              className="px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer"
              style={{
                background:
                  activeFilter === "All" ? "#f97316" : "rgba(255,255,255,0.04)",
                color:
                  activeFilter === "All" ? "#ffffff" : "rgba(255,255,255,0.6)",
                border: `1px solid ${
                  activeFilter === "All"
                    ? "#f97316"
                    : "rgba(255,255,255,0.09)"
                }`,
              }}
            >
              {isPt ? "Todos" : "All"}
            </button>

            {CATEGORIES.map((cat) => {
              const active = activeFilter === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveFilter(cat.id)}
                  className="px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer"
                  style={{
                    background: active ? "#f97316" : "rgba(255,255,255,0.04)",
                    color: active ? "#ffffff" : "rgba(255,255,255,0.6)",
                    border: `1px solid ${
                      active ? "#f97316" : "rgba(255,255,255,0.09)"
                    }`,
                  }}
                >
                  {isPt ? cat.pt : cat.en}
                </button>
              );
            })}
          </div>
        </div>

        {/* Thread Items */}
        <div className="divide-y divide-white/[0.06]">
          {/* Author's own pending comments */}
          {visiblePending.map((rev) => (
            <div
              key={rev.id}
              className="p-5 flex items-start gap-3.5"
              style={{ background: "rgba(249,115,22,0.05)" }}
            >
              {rev.authorAvatar ? (
                <img
                  src={rev.authorAvatar}
                  alt={rev.authorName}
                  className="w-9 h-9 rounded-full object-cover border border-white/15 shrink-0 mt-0.5"
                />
              ) : (
                <div className="w-9 h-9 rounded-full bg-orange-500/20 text-orange-400 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {(rev.authorName || "U").charAt(0).toUpperCase()}
                </div>
              )}

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 flex-wrap mb-1.5">
                  <div className="flex items-center gap-2 flex-wrap min-w-0">
                    <span className="text-sm font-bold text-white">
                      {rev.authorName}
                    </span>
                    {rev.category && (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white/[0.06] text-white/60 border border-white/10">
                        {getCategoryLabel(rev.category, isPt)}
                      </span>
                    )}
                    {Number(rev.rating) > 0 && (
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
                    )}
                    <span className="text-xs text-white/35">
                      · {formatRelativeDate(rev.createdAt, isPt)}
                    </span>
                  </div>

                  <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-orange-500/15 text-orange-400 border border-orange-500/30 shrink-0">
                    <Clock size={11} />
                    {isPt ? "Aguardando moderação" : "Pending moderation"}
                  </span>
                </div>

                <p className="text-sm text-white/80 leading-relaxed whitespace-pre-line break-words [overflow-wrap:anywhere]">
                  {rev.comment}
                </p>

                {rev.photoUrl && (
                  <button
                    type="button"
                    onClick={() => setLightboxSrc(rev.photoUrl)}
                    className="mt-3 block cursor-pointer"
                  >
                    <img
                      src={rev.photoUrl}
                      alt="Comment attachment"
                      className="max-h-48 rounded-xl border border-white/10 object-cover hover:opacity-90 transition-opacity"
                    />
                  </button>
                )}
              </div>
            </div>
          ))}

          {/* Approved comments */}
          {loading ? (
            <div className="p-8 text-center text-xs text-white/40">
              {isPt ? "Carregando comentários..." : "Loading comments..."}
            </div>
          ) : visibleApproved.length === 0 && visiblePending.length === 0 ? (
            <div className="p-10 text-center text-xs sm:text-sm text-white/40">
              {activeFilter === "All"
                ? isPt
                  ? "Nenhum comentário aprovado ainda. Seja o primeiro a comentar!"
                  : "No approved comments yet. Be the first to comment!"
                : isPt
                ? "Nenhum comentário nesta categoria ainda."
                : "No comments in this category yet."}
            </div>
          ) : (
            visibleApproved.map((rev) => (
              <div key={rev.id} className="p-5 flex items-start gap-3.5">
                {rev.authorAvatar ? (
                  <img
                    src={rev.authorAvatar}
                    alt={rev.authorName}
                    className="w-9 h-9 rounded-full object-cover border border-white/15 shrink-0 mt-0.5"
                  />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-white/10 text-white/80 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {(rev.authorName || "U").charAt(0).toUpperCase()}
                  </div>
                )}

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1.5">
                    <span className="text-sm font-bold text-white">
                      {rev.authorName}
                    </span>

                    {rev.category && rev.category !== "General" && (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white/[0.06] text-white/60 border border-white/10">
                        {getCategoryLabel(rev.category, isPt)}
                      </span>
                    )}

                    {Number(rev.rating) > 0 && (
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
                    )}

                    <span className="text-xs text-white/35">
                      · {formatRelativeDate(rev.createdAt, isPt)}
                    </span>
                  </div>

                  <p className="text-sm text-white/80 leading-relaxed whitespace-pre-line break-words [overflow-wrap:anywhere]">
                    {rev.comment}
                  </p>

                  {rev.photoUrl && (
                    <button
                      type="button"
                      onClick={() => setLightboxSrc(rev.photoUrl)}
                      className="mt-3 block cursor-pointer"
                    >
                      <img
                        src={rev.photoUrl}
                        alt="Comment attachment"
                        className="max-h-56 rounded-xl border border-white/10 object-cover hover:opacity-90 transition-opacity"
                      />
                    </button>
                  )}

                  {/* Reply button under every approved comment */}
                  <div className="mt-2.5 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setReplyError("");
                        setReplyingToId(replyingToId === rev.id ? "" : rev.id);
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/45 hover:text-[#f97316] transition-colors cursor-pointer"
                    >
                      <Reply size={13} />
                      {isPt ? "Responder" : "Reply"}
                    </button>
                  </div>

                  {/* Reply sent confirmation */}
                  {replyNoticeId === rev.id && (
                    <div className="mt-2.5 px-3 py-2 rounded-lg bg-green-500/10 border border-green-500/25 text-[11px] text-green-300 flex items-center gap-1.5">
                      <CheckCircle2 size={13} className="shrink-0" />
                      <span>
                        {isPt
                          ? "Resposta enviada! Ela ficará pública assim que aprovada pela moderação."
                          : "Reply sent! It will appear publicly once approved by moderation."}
                      </span>
                    </div>
                  )}

                  {/* Inline Reply Composer */}
                  {replyingToId === rev.id && (
                    <div className="mt-3 pl-4 border-l-2 border-white/15">
                      {auth.isSignedIn ? (
                        <form
                          onSubmit={(e) => handleSubmitReply(e, rev.id)}
                          className="flex flex-col gap-2 bg-[#141414] p-3 rounded-xl border border-white/10"
                        >
                          <textarea
                            rows={2}
                            required
                            maxLength={1500}
                            placeholder={
                              isPt
                                ? `Respondendo a ${rev.authorName}...`
                                : `Replying to ${rev.authorName}...`
                            }
                            value={replyDrafts[rev.id] || ""}
                            onChange={(e) =>
                              setReplyDrafts((prev) => ({
                                ...prev,
                                [rev.id]: e.target.value,
                              }))
                            }
                            className="w-full px-3 py-2 rounded-lg text-xs sm:text-sm text-white bg-white/[0.04] border border-white/10 outline-none focus:border-[#f97316] resize-y"
                          />
                          {replyError && (
                            <p className="text-[11px] text-red-400">
                              {replyError}
                            </p>
                          )}
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setReplyingToId("")}
                              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white/50 hover:text-white cursor-pointer"
                            >
                              {isPt ? "Cancelar" : "Cancel"}
                            </button>
                            <button
                              type="submit"
                              disabled={
                                isPending || !(replyDrafts[rev.id] || "").trim()
                              }
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold text-white transition-all hover:brightness-110 disabled:opacity-45 cursor-pointer"
                              style={{ background: "#f97316" }}
                            >
                              <Send size={12} />
                              {isPt ? "Enviar Resposta" : "Post Reply"}
                            </button>
                          </div>
                        </form>
                      ) : (
                        <div className="p-3 rounded-xl bg-white/[0.03] border border-dashed border-white/12 flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs text-white/55">
                            {isPt
                              ? "Entre na sua conta para responder este comentário."
                              : "Sign in to reply to this comment."}
                          </span>
                          <ClerkUserWidget
                            lang={lang}
                            compact={true}
                            label={isPt ? "Entrar" : "Sign In"}
                          />
                        </div>
                      )}
                    </div>
                  )}

                  {/* Nested Replies Thread (Official Admin Reply + Community User Replies) */}
                  {(rev.adminReply?.content ||
                    (Array.isArray(rev.replies) &&
                      rev.replies.some(
                        (rep) =>
                          rep.status === "approved" ||
                          (rep.status === "pending" &&
                            auth.isSignedIn &&
                            auth.userId &&
                            rep.authorId === auth.userId)
                      ))) && (
                    <div className="mt-4 pl-4 border-l-2 border-white/10 flex flex-col gap-3.5">
                      {rev.adminReply?.content && (
                        <div className="flex items-start gap-2.5">
                          <div className="w-7 h-7 rounded-full bg-black/60 border border-[#f97316]/35 flex items-center justify-center overflow-hidden shrink-0 mt-0.5">
                            <img
                              src={
                                rev.adminReply.authorAvatar || "/na-studios.svg"
                              }
                              alt={
                                rev.adminReply.authorName || "New Age Studios"
                              }
                              className="w-4 h-4 object-contain"
                              style={
                                (
                                  rev.adminReply.authorAvatar ||
                                  "/na-studios.svg"
                                ).includes("na-studios.svg")
                                  ? { filter: "brightness(0) invert(1)" }
                                  : {}
                              }
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap mb-1">
                              <span className="text-xs font-bold text-white">
                                {rev.adminReply.authorName || "New Age Studios"}
                              </span>
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-orange-500/15 text-orange-400 border border-orange-500/30">
                                <ShieldCheck size={10} />
                                {isPt ? "Equipe Oficial" : "Official Team"}
                              </span>
                              <span className="text-[11px] text-white/35">
                                ·{" "}
                                {formatRelativeDate(
                                  rev.adminReply.createdAt,
                                  isPt
                                )}
                              </span>
                            </div>
                            <p className="text-xs sm:text-sm text-white/75 leading-relaxed whitespace-pre-line break-words [overflow-wrap:anywhere]">
                              {rev.adminReply.content}
                            </p>
                          </div>
                        </div>
                      )}

                      {(rev.replies || [])
                        .filter(
                          (rep) =>
                            rep.status === "approved" ||
                            (rep.status === "pending" &&
                              auth.isSignedIn &&
                              auth.userId &&
                              rep.authorId === auth.userId)
                        )
                        .map((rep) => (
                          <div key={rep.id} className="flex items-start gap-2.5">
                            {rep.authorAvatar ? (
                              <img
                                src={rep.authorAvatar}
                                alt={rep.authorName}
                                className="w-7 h-7 rounded-full object-cover border border-white/15 shrink-0 mt-0.5"
                              />
                            ) : (
                              <div className="w-7 h-7 rounded-full bg-white/10 text-white/80 text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                                {(rep.authorName || "U").charAt(0).toUpperCase()}
                              </div>
                            )}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap mb-1">
                                <span className="text-xs font-bold text-white">
                                  {rep.authorName}
                                </span>
                                {rep.isAdmin && (
                                  <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-orange-500/15 text-orange-400 border border-orange-500/30">
                                    <ShieldCheck size={10} />
                                    {isPt ? "Equipe Oficial" : "Official Team"}
                                  </span>
                                )}
                                {rep.status === "pending" && (
                                  <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-orange-500/15 text-orange-400 border border-orange-500/30">
                                    <Clock size={10} />
                                    {isPt
                                      ? "Aguardando moderação"
                                      : "Pending moderation"}
                                  </span>
                                )}
                                <span className="text-[11px] text-white/35">
                                  · {formatRelativeDate(rep.createdAt, isPt)}
                                </span>
                              </div>
                              <p className="text-xs sm:text-sm text-white/75 leading-relaxed whitespace-pre-line break-words [overflow-wrap:anywhere]">
                                {rep.content}
                              </p>
                            </div>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Photo Lightbox */}
      {lightboxSrc && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm"
          onClick={() => setLightboxSrc("")}
        >
          <button
            type="button"
            onClick={() => setLightboxSrc("")}
            className="absolute top-5 right-5 p-2 rounded-full bg-white/10 text-white hover:bg-white/20 cursor-pointer"
          >
            <X size={20} />
          </button>
          <img
            src={lightboxSrc}
            alt="Full size preview"
            className="max-w-full max-h-[85vh] rounded-2xl object-contain shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
