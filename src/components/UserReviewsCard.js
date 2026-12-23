"use client";

import { Star } from "lucide-react";

export default function UserReviewsCard({ reviews = [], lang = "pt-br" }) {
  const isPt = lang === "pt-br";
  const ratedApproved = (reviews || []).filter(
    (r) => r.status === "approved" && Number(r.rating) >= 1
  );

  const total = ratedApproved.length;
  const average =
    total > 0
      ? ratedApproved.reduce((acc, r) => acc + Number(r.rating), 0) / total
      : 0;

  const bars = [5, 4, 3, 2, 1].map((star) => {
    const count = ratedApproved.filter(
      (r) => Math.round(Number(r.rating)) === star
    ).length;
    const pct = total > 0 ? Math.round((count / total) * 100) : 0;
    return { star, count, pct };
  });

  const roundedStars = Math.round(average);

  return (
    <div
      className="mt-4 rounded-2xl overflow-hidden"
      style={{
        background: "#191919",
        border: "1px solid rgba(255,255,255,0.07)",
      }}
    >
      {/* Header */}
      <div
        className="px-5 py-4"
        style={{ borderBottom: "1px solid rgba(255,255,255,0.07)" }}
      >
        <h3
          className="text-base font-extrabold text-white"
          style={{ fontFamily: "'Barlow', sans-serif" }}
        >
          {isPt ? "Avaliações dos Usuários" : "User Reviews"}
        </h3>
      </div>

      {/* Score & Breakdown */}
      <div className="p-5">
        <div
          className="flex items-center gap-4 pb-5 mb-5"
          style={{ borderBottom: "1px solid rgba(255,255,255,0.07)" }}
        >
          <span
            className="text-4xl font-extrabold text-white leading-none tabular-nums"
            style={{ fontFamily: "'Barlow', sans-serif" }}
          >
            {total > 0 ? average.toFixed(1) : "0.0"}
          </span>

          <div className="flex flex-col">
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <Star
                  key={n}
                  size={17}
                  className={
                    n <= roundedStars ? "text-[#facc15]" : "text-white/15"
                  }
                  fill={n <= roundedStars ? "#facc15" : "none"}
                />
              ))}
            </div>
            <span className="text-xs text-white/50 mt-1">
              {total}{" "}
              {isPt
                ? total === 1
                  ? "avaliação"
                  : "avaliações"
                : total === 1
                ? "review"
                : "reviews"}
            </span>
          </div>
        </div>

        {/* 5-star to 1-star percentage bars */}
        <div className="flex flex-col gap-2.5">
          {bars.map(({ star, pct }) => (
            <div key={star} className="flex items-center gap-2.5 text-xs">
              <span className="w-7 text-white/70 font-semibold flex items-center gap-1 shrink-0 tabular-nums">
                {star}
                <Star size={12} className="text-[#facc15]" fill="#facc15" />
              </span>
              <div className="flex-1 h-2 rounded-full bg-white/[0.08] overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${pct}%`,
                    background: "#facc15",
                  }}
                />
              </div>
              <span className="w-9 text-right text-white/55 tabular-nums shrink-0">
                {pct}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
