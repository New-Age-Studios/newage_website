"use client";

import { useState, useTransition, useEffect } from "react";
import {
  Heart,
  MessageSquare,
  Pin,
  Plane,
  Gamepad2,
  Sparkles,
  Send,
  Calendar,
  Lock,
} from "lucide-react";
import { getForumPosts, likeForumPost, addForumComment } from "@/lib/store";
import { parseLocalizedDescription } from "@/lib/tebex";
import ClerkUserWidget, { useResolvedAuth } from "./ClerkUserWidget";

function extractYoutubeId(url) {
  if (!url) return null;
  const regex =
    /(?:https?:\/\/)?(?:www\.)?(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/i;
  const m = url.match(regex);
  return m ? m[1] : null;
}

export default function ForumClient({ initialPosts = [], lang = "en" }) {
  const isPt = lang === "pt-br";
  const [posts, setPosts] = useState(initialPosts);
  const [activeGame, setActiveGame] = useState("All");
  const [expandedComments, setExpandedComments] = useState({});
  const [commentInputs, setCommentInputs] = useState({});
  const [likedIds, setLikedIds] = useState({});
  const [loading, setLoading] = useState(initialPosts.length === 0);
  const [isPending, startTransition] = useTransition();
  const auth = useResolvedAuth();

  useEffect(() => {
    getForumPosts()
      .then((livePosts) => {
        if (Array.isArray(livePosts)) setPosts(livePosts);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const games = ["All", "MSFS", "FiveM", "General"];

  const filteredPosts =
    activeGame === "All"
      ? posts
      : posts.filter((p) => (p.game || "General").toLowerCase() === activeGame.toLowerCase());

  const handleLike = (postId) => {
    if (likedIds[postId]) return;
    setLikedIds((prev) => ({ ...prev, [postId]: true }));
    setPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, likes: (p.likes || 0) + 1 } : p))
    );
    startTransition(async () => {
      await likeForumPost(postId);
    });
  };

  const handleAddComment = (e, postId) => {
    e.preventDefault();
    const text = (commentInputs[postId] || "").trim();
    if (!text) return;

    if (!auth.isSignedIn) {
      alert(
        isPt
          ? "Faça login no topo do Fórum (Clerk) para publicar um comentário."
          : "Please sign in at the top of the Forum (Clerk) to post a comment."
      );
      return;
    }

    const authorName = auth.userName || "Community Member";
    const authorAvatar = auth.userAvatar || "";

    setCommentInputs((prev) => ({ ...prev, [postId]: "" }));

    startTransition(async () => {
      const updated = await addForumComment(postId, {
        authorName,
        authorAvatar,
        content: text,
      });
      if (updated) {
        setPosts((prev) => prev.map((p) => (p.id === postId ? updated : p)));
      }
    });
  };

  return (
    <div>
      {/* Top Filter + Clerk User Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-white/10">
        <div className="flex flex-wrap gap-2.5">
          {games.map((g) => (
            <button
              key={g}
              onClick={() => setActiveGame(g)}
              className="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center gap-1.5"
              style={{
                background:
                  activeGame === g
                    ? "rgba(249,115,22,0.16)"
                    : "rgba(255,255,255,0.04)",
                color: activeGame === g ? "#f97316" : "rgba(255,255,255,0.55)",
                border: `1px solid ${
                  activeGame === g
                    ? "rgba(249,115,22,0.35)"
                    : "rgba(255,255,255,0.07)"
                }`,
              }}
            >
              {g === "MSFS" && <Plane size={14} />}
              {g === "FiveM" && <Gamepad2 size={14} />}
              {g === "All" ? (isPt ? "Todos" : "All") : g === "General" ? (isPt ? "Geral" : "General") : g}
            </button>
          ))}
        </div>

        <ClerkUserWidget lang={lang} />
      </div>

      {/* Posts Feed */}
      <div className="flex flex-col gap-6">
        {filteredPosts.map((post) => {
          const ytId = extractYoutubeId(post.youtubeUrl);
          const comments = post.comments || [];
          const isCommentsOpen = Boolean(expandedComments[post.id]);

          return (
            <article
              key={post.id}
              className="rounded-2xl overflow-hidden transition-all"
              style={{
                background: "#191919",
                border: post.pinned
                  ? "1px solid rgba(249,115,22,0.28)"
                  : "1px solid rgba(255,255,255,0.07)",
              }}
            >
              <div className="p-6 lg:p-8">
                {/* Post Meta & Badges */}
                <div className="flex items-center justify-between gap-4 flex-wrap mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-black/50 border border-white/10 flex items-center justify-center overflow-hidden shrink-0">
                      <img
                        src={post.authorAvatar || "/na-studios.svg"}
                        alt={post.authorName}
                        className="w-6 h-6 object-contain"
                        style={
                          (post.authorAvatar || "/na-studios.svg").includes("na-studios.svg")
                            ? { filter: "brightness(0) invert(1)" }
                            : {}
                        }
                      />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-white">
                          {post.authorName || "New Age Studios"}
                        </span>
                        <span
                          className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full"
                          style={{
                            background: "rgba(249,115,22,0.15)",
                            color: "#f97316",
                            border: "1px solid rgba(249,115,22,0.3)",
                          }}
                        >
                          {post.authorRole || "Developer"}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-white/40 mt-0.5">
                        <Calendar size={11} />
                        <span>
                          {post.createdAt
                            ? new Date(post.createdAt).toLocaleDateString(
                                isPt ? "pt-BR" : "en-US",
                                { day: "2-digit", month: "short", year: "numeric" }
                              )
                            : ""}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    {post.pinned && (
                      <span
                        className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full"
                        style={{
                          background: "rgba(249,115,22,0.18)",
                          color: "#f97316",
                          border: "1px solid rgba(249,115,22,0.35)",
                        }}
                      >
                        <Pin size={11} />
                        {isPt ? "Fixado" : "Pinned"}
                      </span>
                    )}
                    <span
                      className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full"
                      style={{
                        background: "rgba(255,255,255,0.06)",
                        color: "rgba(255,255,255,0.8)",
                        border: "1px solid rgba(255,255,255,0.1)",
                      }}
                    >
                      {post.game === "MSFS" ? (
                        <Plane size={11} className="text-[#f97316]" />
                      ) : post.game === "FiveM" ? (
                        <Gamepad2 size={11} className="text-[#f97316]" />
                      ) : (
                        <Sparkles size={11} className="text-[#f97316]" />
                      )}
                      {post.game || "General"}
                    </span>
                    {post.tag && (
                      <span
                        className="text-[11px] font-semibold px-2.5 py-1 rounded-full"
                        style={{
                          background: "rgba(255,255,255,0.04)",
                          color: "rgba(255,255,255,0.5)",
                          border: "1px solid rgba(255,255,255,0.08)",
                        }}
                      >
                        {post.tag}
                      </span>
                    )}
                  </div>
                </div>

                {/* Title */}
                <h2
                  className="text-xl sm:text-2xl font-extrabold text-white mb-4"
                  style={{ fontFamily: "'Barlow', sans-serif" }}
                >
                  {post.title}
                </h2>

                {/* Media (YouTube or Cover Image) */}
                {ytId ? (
                  <div
                    className="rounded-xl overflow-hidden mb-5 bg-black border border-white/10"
                    style={{ aspectRatio: "16/9" }}
                  >
                    <iframe
                      width="100%"
                      height="100%"
                      src={`https://www.youtube.com/embed/${ytId}`}
                      title={post.title}
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                ) : post.coverImage ? (
                  <div
                    className="rounded-xl overflow-hidden mb-5 bg-black/40 border border-white/10 max-h-[420px]"
                  >
                    <img
                      src={post.coverImage}
                      alt={post.title}
                      className="w-full h-full object-cover max-h-[420px]"
                    />
                  </div>
                ) : null}

                {/* Body Content */}
                <div
                  className="tebex-description prose prose-invert max-w-full text-sm sm:text-base leading-relaxed"
                  style={{ color: "rgba(255,255,255,0.72)" }}
                  dangerouslySetInnerHTML={{
                    __html: parseLocalizedDescription(post.content, lang),
                  }}
                />

                {/* Footer Actions (Likes & Comments toggle) */}
                <div className="flex items-center gap-4 mt-6 pt-4 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => handleLike(post.id)}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all hover:bg-white/10 cursor-pointer"
                    style={{
                      background: likedIds[post.id]
                        ? "rgba(249,115,22,0.16)"
                        : "rgba(255,255,255,0.04)",
                      color: likedIds[post.id] ? "#f97316" : "rgba(255,255,255,0.7)",
                      border: `1px solid ${
                        likedIds[post.id]
                          ? "rgba(249,115,22,0.35)"
                          : "rgba(255,255,255,0.08)"
                      }`,
                    }}
                  >
                    <Heart
                      size={14}
                      fill={likedIds[post.id] ? "currentColor" : "none"}
                    />
                    <span>{post.likes || 0}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setExpandedComments((prev) => ({
                        ...prev,
                        [post.id]: !prev[post.id],
                      }))
                    }
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all hover:bg-white/10 cursor-pointer"
                    style={{
                      background: "rgba(255,255,255,0.04)",
                      color: "rgba(255,255,255,0.7)",
                      border: "1px solid rgba(255,255,255,0.08)",
                    }}
                  >
                    <MessageSquare size={14} />
                    <span>
                      {comments.length}{" "}
                      {isPt
                        ? comments.length === 1
                          ? "Comentário"
                          : "Comentários"
                        : comments.length === 1
                        ? "Comment"
                        : "Comments"}
                    </span>
                  </button>
                </div>

                {/* Comments Section */}
                {isCommentsOpen && (
                  <div className="mt-5 pt-5 border-t border-white/10 flex flex-col gap-4">
                    {/* Comments list */}
                    {comments.length === 0 ? (
                      <p className="text-xs text-white/40">
                        {isPt
                          ? "Nenhum comentário ainda. Seja o primeiro a comentar!"
                          : "No comments yet. Be the first to comment!"}
                      </p>
                    ) : (
                      <div className="flex flex-col gap-3">
                        {comments.map((c) => (
                          <div
                            key={c.id}
                            className="p-3.5 rounded-xl bg-black/30 border border-white/5"
                          >
                            <div className="flex items-center justify-between gap-2 mb-1.5">
                              <div className="flex items-center gap-2 min-w-0">
                                {c.authorAvatar ? (
                                  <img
                                    src={c.authorAvatar}
                                    alt={c.authorName}
                                    className="w-5 h-5 rounded-full object-cover shrink-0 border border-white/10"
                                  />
                                ) : (
                                  <div className="w-5 h-5 rounded-full bg-orange-500/20 text-orange-400 text-[10px] font-bold flex items-center justify-center shrink-0">
                                    {(c.authorName || "U").charAt(0).toUpperCase()}
                                  </div>
                                )}
                                <span className="text-xs font-bold text-white truncate">
                                  {c.authorName}
                                </span>
                              </div>
                              <span className="text-[11px] text-white/35 shrink-0">
                                {c.createdAt
                                  ? new Date(c.createdAt).toLocaleDateString(
                                      isPt ? "pt-BR" : "en-US"
                                    )
                                  : ""}
                              </span>
                            </div>
                            <p className="text-xs sm:text-sm text-white/75 leading-relaxed">
                              {c.content}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* New Comment Input (Requires Account) */}
                    {auth.isSignedIn ? (
                      <form
                        onSubmit={(e) => handleAddComment(e, post.id)}
                        className="flex flex-col gap-2"
                      >
                        <div className="flex items-center gap-2 text-[11px] text-white/45">
                          <span>
                            {isPt ? "Comentando como" : "Commenting as"}{" "}
                            <strong className="text-white/85">
                              {auth.userName}
                            </strong>
                          </span>
                        </div>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder={
                              isPt
                                ? "Escreva seu comentário..."
                                : "Write your comment..."
                            }
                            value={commentInputs[post.id] || ""}
                            onChange={(e) =>
                              setCommentInputs((prev) => ({
                                ...prev,
                                [post.id]: e.target.value,
                              }))
                            }
                            className="flex-1 px-4 py-2.5 rounded-xl text-xs sm:text-sm text-white bg-white/5 border border-white/10 outline-none focus:border-[#f97316]"
                          />
                          <button
                            type="submit"
                            disabled={
                              isPending || !(commentInputs[post.id] || "").trim()
                            }
                            className="px-4 py-2.5 rounded-xl text-xs font-bold text-white flex items-center gap-1.5 transition-all hover:brightness-110 disabled:opacity-40 cursor-pointer shrink-0"
                            style={{ background: "#f97316" }}
                          >
                            <Send size={14} />
                            {isPt ? "Enviar" : "Post"}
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
                        <div className="flex items-center gap-2.5 text-xs text-white/60">
                          <Lock size={14} className="text-[#f97316] shrink-0" />
                          <span>
                            {isPt
                              ? "Crie uma conta rápida ou faça login para comentar com seu nome."
                              : "Create a quick account or sign in to comment with your name."}
                          </span>
                        </div>
                        <ClerkUserWidget
                          lang={lang}
                          label={isPt ? "Criar conta / Entrar" : "Sign Up / Sign In"}
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            </article>
          );
        })}

        {loading && filteredPosts.length === 0 && (
          <div className="text-center py-20 text-white/40 text-sm">
            {isPt ? "Carregando publicações..." : "Loading posts..."}
          </div>
        )}

        {!loading && filteredPosts.length === 0 && (
          <div className="text-center py-20 text-white/35 text-sm">
            {isPt
              ? "Nenhuma publicação no fórum ainda. Em breve novidades!"
              : "No development posts yet. Stay tuned!"}
          </div>
        )}
      </div>
    </div>
  );
}
