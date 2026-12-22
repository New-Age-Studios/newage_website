import { getInitialMsfsProducts, getInitialForumPosts } from "@/lib/store";
import { isFirebaseConfigured, isFirebaseStorageConfigured } from "@/lib/firebase";
import AdminClient from "@/components/AdminClient";

export const metadata = {
  title: "Admin Panel | New Age Studios",
  robots: "noindex, nofollow",
};

export default async function AdminPage({ params }) {
  const { lang } = await params;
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
