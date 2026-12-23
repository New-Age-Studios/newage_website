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
        <h1
          className="mb-8"
          style={{
            fontSize: "clamp(1.75rem, 3vw, 2.25rem)",
            fontWeight: 800,
            color: "#f2f2f2",
            fontFamily: "'Barlow', sans-serif",
          }}
        >
          {isPt ? "Fórum de Desenvolvimento" : "Development Forum"}
        </h1>

        <ForumClient initialPosts={posts} lang={lang} />
      </div>
    </div>
  );
}
