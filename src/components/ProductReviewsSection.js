"use client";

import { useState, useEffect, useTransition } from "react";
import { Star, Send, Lock, Clock, CheckCircle2, MessageSquare } from "lucide-react";
import { getProductReviews, submitProductReview } from "@/lib/store";
import ClerkUserWidget, { useResolvedAuth } from "./ClerkUserWidget";

const RATING_LABELS_PT = {
  1: "1 estrela — Muito ruim",
  2: "2 estrelas — Regular",
  3: "3 estrelas — Bom",
  4: "4 estrelas — Muito bom",
  5: "5 estrelas — Excelente",
};

const RATING_LABELS_EN = {
  1: "1 star — Poor",
  2: "2 stars — Fair",
  3: "3 stars — Good",
  4: "4 stars — Very good",
  5: "5 stars — Excellent",
};

function StarRow({ value = 0, size = 14 }) {
  const rounded = Math.round(value);
  return (
    <div className="inline-flex items-center gap-0.5" aria-label={`${value} / 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          size={size}
          className={n <= rounded ? "text-[#f97316]" : "text-white/15"}
          fill={n <= rounded ? "#f97316" : "none"}
        />
      ))}
    </div>
  );
}

export default function ProductReviewsSection({
  productId,
  productType = "msfs",
  productName = "",
  lang = "pt-br",
}) {
  const isPt = lang === "pt-br";
  const auth = useResolvedAuth();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submittedNotice, setSubmittedNotice] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    let active = true;
    setLoading(true);
    getProductReviews(productId, productType)
      .then((items) => {
        if (active && Array.isArray(items)) setReviews(items);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [productId, productType]);

  const approvedReviews = reviews.filter((r) => r.status === "approved");
  const ownPendingReviews = auth.isSignedIn
    ? reviews.filter(
        (r) =>
          r.status === "pending" &&
          auth.userId &&
          r.authorId === auth.userId
      )
    : [];

  const totalApproved = approvedReviews.length;
  const averageRating =
    totalApproved > 0
      ? approvedReviews.reduce((acc, r) => acc + (Number(r.rating) || 0), 0) /
        totalApproved
      : 0;

  const countsByStar = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: approvedReviews.filter((r) => Math.round(r.rating) === star).length,
  }));

  const activeStarValue = hoverRating || rating;
  const labels = isPt ? RATING_LABELS_PT : RATING_LABELS_EN;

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
          rating,
          comment: clean,
          authorId: auth.userId || "user",
          authorName: auth.userName || "Community Member",
          authorAvatar: auth.userAvatar || "",
        });
        setReviews((prev) => [saved, ...prev]);
        setComment("");
        setRating(5);
        setSubmittedNotice(true);
      } catch (err) {
        console.error(err);
        setErrorMsg(
          isPt
            ? "Não foi possível enviar sua avaliação agora. Tente novamente."
            : "Could not submit your review right now. Please try again."
        );
      }
    });
  };

  return (
    <section
      className="rounded-2xl p-5 lg:p-6"
      style={{
        background: "#191919",
        border: "1px solid rgba(255,255,255,0.07)",
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap mb-6 pb-5 border-b border-white/[0.07]">
        <div>
          <h2
            className="text-xl font-extrabold text-white flex items-center gap-2"
            style={{ fontFamily: "'Barlow', sans-serif" }}
          >
            <MessageSquare size={18} className="text-[#f97316]" />
            {isPt ? "Avaliações & Comentários" : "Ratings & Reviews"}
          </h2>
          <p className="text-xs text-white/45 mt-1">
            {isPt
              ? "Opiniões da comunidade sobre este produto (passam por moderação antes de aparecer)."
              : "Community feedback on this product (moderated before appearing publicly)."}
          </p>
        </div>

        {totalApproved > 0 && (
          <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10">
            <span
              className="text-2xl font-extrabold text-white leading-none"
              style={{ fontFamily: "'Barlow', sans-serif" }}
            >
              {averageRating.toFixed(1)}
            </span>
            <div className="flex flex-col">
              <StarRow value={averageRating} size={13} />
              <span className="text-[11px] text-white/45 mt-0.5">
                {totalApproved}{" "}
                {isPt
                  ? totalApproved === 1
                    ? "avaliação"
                    : "avaliações"
                  : totalApproved === 1
                  ? "review"
                  : "reviews"}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Rating Breakdown (when approved reviews exist) */}
      {totalApproved > 0 && (
        <div className="grid sm:grid-cols-[160px_1fr] gap-5 items-center mb-6 p-4 rounded-xl bg-black/25 border border-white/[0.06]">
          <div className="text-center sm:border-r sm:border-white/[0.07] sm:pr-4">
            <p
              className="text-4xl font-extrabold text-white leading-none mb-1.5"
              style={{ fontFamily: "'Barlow', sans-serif" }}
            >
              {averageRating.toFixed(1)}
            </p>
            <StarRow value={averageRating} size={15} />
            <p className="text-xs text-white/45 mt-1.5">
              {totalApproved}{" "}
              {isPt
                ? totalApproved === 1
                  ? "avaliação aprovada"
                  : "avaliações aprovadas"
                : totalApproved === 1
                ? "approved review"
                : "approved reviews"}
            </p>
          </div>

          <div className="flex flex-col gap-1.5">
            {countsByStar.map(({ star, count }) => {
              const pct = totalApproved > 0 ? (count / totalApproved) * 100 : 0;
              return (
                <div key={star} className="flex items-center gap-2.5 text-xs">
                  <span className="w-8 text-white/60 font-semibold flex items-center gap-1 shrink-0">
                    {star}
                    <Star size={11} className="text-[#f97316]" fill="#f97316" />
                  </span>
                  <div className="flex-1 h-2 rounded-full bg-white/[0.07] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${pct}%`,
                        background: "#f97316",
                      }}
                    />
                  </div>
                  <span className="w-6 text-right text-white/45 tabular-nums shrink-0">
                    {count}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Submission Confirmation Notice */}
      {submittedNotice && (
        <div
          className="mb-6 p-4 rounded-xl flex items-start gap-3 text-xs sm:text-sm"
          style={{
            background: "rgba(34,197,94,0.12)",
            border: "1px solid rgba(34,197,94,0.28)",
            color: "#86efac",
          }}
        >
          <CheckCircle2 size={18} className="text-green-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-green-300">
              {isPt
                ? "Avaliação enviada para moderação!"
                : "Review sent for moderation!"}
            </p>
            <p className="text-xs text-green-200/80 mt-0.5">
              {isPt
                ? "Obrigado pelo seu feedback. Assim que for aprovada no painel da New Age Studios, ela ficará visível para toda a comunidade."
                : "Thank you for your feedback. Once approved by our team, it will appear publicly for the community."}
            </p>
          </div>
        </div>
      )}

      {/* Review Composer */}
      <div className="mb-7">
        {auth.isSignedIn ? (
          <form
            onSubmit={handleSubmit}
            className="p-4 sm:p-5 rounded-xl bg-black/25 border border-white/[0.07] flex flex-col gap-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-white/85">
                  {isPt ? "Deixe sua avaliação" : "Write a review"}
                </p>
                <p className="text-[11px] text-white/45 mt-0.5">
                  {isPt ? "Avaliando como" : "Reviewing as"}{" "}
                  <strong className="text-white/80">{auth.userName}</strong>
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div
                  className="inline-flex items-center gap-1"
                  onMouseLeave={() => setHoverRating(0)}
                >
                  {[1, 2, 3, 4, 5].map((star) => {
                    const filled = star <= activeStarValue;
                    return (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        onMouseEnter={() => setHoverRating(star)}
                        aria-label={labels[star]}
                        className="p-1 rounded-lg transition-transform hover:scale-110 cursor-pointer"
                      >
                        <Star
                          size={22}
                          className={filled ? "text-[#f97316]" : "text-white/25"}
                          fill={filled ? "#f97316" : "none"}
                        />
                      </button>
                    );
                  })}
                </div>
                <span className="text-xs font-semibold text-orange-400 hidden sm:inline">
                  {labels[activeStarValue]}
                </span>
              </div>
            </div>

            <textarea
              rows={3}
              required
              maxLength={1500}
              placeholder={
                isPt
                  ? "Conte como foi sua experiência com este produto (qualidade, FPS, detalhes, suporte)..."
                  : "Share your experience with this product (quality, FPS, details, support)..."
              }
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full px-4 py-3 rounded-xl text-sm text-white bg-white/[0.04] border border-white/10 outline-none focus:border-[#f97316] resize-y"
            />

            {errorMsg && <p className="text-xs text-red-400">{errorMsg}</p>}

            <div className="flex items-center justify-between gap-3">
              <span className="text-[11px] text-white/35">
                {comment.length}/1500
              </span>
              <button
                type="submit"
                disabled={isPending || !comment.trim()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white transition-all hover:brightness-110 disabled:opacity-45 cursor-pointer"
                style={{ background: "#f97316" }}
              >
                <Send size={14} />
                {isPending
                  ? isPt
                    ? "Enviando..."
                    : "Submitting..."
                  : isPt
                  ? "Enviar Avaliação"
                  : "Submit Review"}
              </button>
            </div>
          </form>
        ) : (
          <div
            className="p-4 sm:p-5 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            style={{
              background: "rgba(255,255,255,0.03)",
              border: "1px dashed rgba(255,255,255,0.12)",
            }}
          >
            <div className="flex items-center gap-2.5 text-xs sm:text-sm text-white/65">
              <Lock size={15} className="text-[#f97316] shrink-0" />
              <span>
                {isPt
                  ? "Entre ou crie uma conta rápida para avaliar (1 a 5 estrelas) e comentar este produto."
                  : "Sign in or create a quick account to rate (1–5 stars) and review this product."}
              </span>
            </div>
            <ClerkUserWidget
              lang={lang}
              label={isPt ? "Entrar / Criar conta" : "Sign In / Sign Up"}
            />
          </div>
        )}
      </div>

      {/* Reviews List */}
      <div className="flex flex-col gap-3">
        {ownPendingReviews.map((rev) => (
          <div
            key={rev.id}
            className="p-4 rounded-xl"
            style={{
              background: "rgba(249,115,22,0.06)",
              border: "1px dashed rgba(249,115,22,0.35)",
            }}
          >
            <div className="flex items-center justify-between gap-2 flex-wrap mb-2">
              <div className="flex items-center gap-2.5">
                {rev.authorAvatar ? (
                  <img
                    src={rev.authorAvatar}
                    alt={rev.authorName}
                    className="w-7 h-7 rounded-full object-cover border border-white/15"
                  />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-orange-500/20 text-orange-400 text-xs font-bold flex items-center justify-center">
                    {(rev.authorName || "U").charAt(0).toUpperCase()}
                  </div>
                )}
                <div>
                  <p className="text-xs font-bold text-white">{rev.authorName}</p>
                  <StarRow value={rev.rating} size={12} />
                </div>
              </div>

              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-orange-500/15 text-orange-400 border border-orange-500/30">
                <Clock size={11} />
                {isPt ? "Aguardando moderação" : "Pending moderation"}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-white/80 leading-relaxed whitespace-pre-line">
              {rev.comment}
            </p>
          </div>
        ))}

        {loading ? (
          <p className="text-xs text-white/40 py-6 text-center">
            {isPt ? "Carregando avaliações..." : "Loading reviews..."}
          </p>
        ) : approvedReviews.length === 0 && ownPendingReviews.length === 0 ? (
          <p className="text-xs sm:text-sm text-white/40 py-6 text-center">
            {isPt
              ? "Nenhuma avaliação aprovada ainda. Seja o primeiro a avaliar!"
              : "No approved reviews yet. Be the first to leave a review!"}
          </p>
        ) : (
          approvedReviews.map((rev) => (
            <div
              key={rev.id}
              className="p-4 rounded-xl bg-black/25 border border-white/[0.06]"
            >
              <div className="flex items-center justify-between gap-2 flex-wrap mb-2">
                <div className="flex items-center gap-2.5">
                  {rev.authorAvatar ? (
                    <img
                      src={rev.authorAvatar}
                      alt={rev.authorName}
                      className="w-8 h-8 rounded-full object-cover border border-white/15 shrink-0"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-orange-500/20 text-orange-400 text-xs font-bold flex items-center justify-center shrink-0">
                      {(rev.authorName || "U").charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <p className="text-xs sm:text-sm font-bold text-white">
                      {rev.authorName}
                    </p>
                    <StarRow value={rev.rating} size={12} />
                  </div>
                </div>

                <span className="text-[11px] text-white/35">
                  {rev.createdAt
                    ? new Date(rev.createdAt).toLocaleDateString(
                        isPt ? "pt-BR" : "en-US"
                      )
                    : ""}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-white/75 leading-relaxed whitespace-pre-line">
                {rev.comment}
              </p>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
