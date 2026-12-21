import { MessageSquareCode } from "lucide-react";
import { getInitialForumPosts } from "@/lib/store";
import ForumClient from "@/components/ForumClient";

export const metadata = {
  title: "Development Forum | New Age Studios",
};

export default async function ForumPage({ params }) {
  const { lang } = await params;
  const isPt = lang === "pt-br";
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
      <div className="container mx-auto max-w-[1000px] px-6 lg:px-12 py-12">
        <div className="mb-8">
          <div
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full mb-3"
            style={{
              background: "rgba(249,115,22,0.12)",
              border: "1px solid rgba(249,115,22,0.25)",
            }}
          >
            <MessageSquareCode size={13} className="text-[#f97316]" />
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#f97316]">
              {isPt ? "Devlog & Comunidade" : "Devlog & Community"}
            </span>
          </div>
          <h1
            className="mb-2"
            style={{
              fontSize: "clamp(1.75rem, 3.5vw, 2.5rem)",
              fontWeight: 800,
              color: "#f2f2f2",
              fontFamily: "'Barlow', sans-serif",
            }}
          >
            {isPt ? "Fórum de Desenvolvimento" : "Development Forum"}
          </h1>
          <p className="text-sm text-white/50 max-w-2xl">
            {isPt
              ? "Acompanhe os bastidores, prévias (WIP), notas de atualização e novos projetos da New Age Studios para Microsoft Flight Simulator e FiveM."
              : "Follow behind-the-scenes updates, work-in-progress previews, release notes, and upcoming New Age Studios projects for Microsoft Flight Simulator and FiveM."}
          </p>
        </div>

        <ForumClient initialPosts={posts} lang={lang} />
      </div>
    </div>
  );
}
