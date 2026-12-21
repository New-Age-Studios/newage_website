import { getPackages } from "@/lib/tebex";
import { getInitialMsfsProducts, getInitialForumPosts } from "@/lib/store";
import { getDictionary } from "@/dictionaries";
import HomeClient from "@/components/HomeClient";

export default async function Home({ params }) {
  const { lang } = await params;
  const dict = await getDictionary(lang);
  const initialProducts = await getPackages().catch(() => []);
  const initialMsfsProducts = getInitialMsfsProducts();
  const initialForumPosts = getInitialForumPosts();

  return (
    <HomeClient
      lang={lang}
      dict={dict}
      initialProducts={initialProducts}
      initialMsfsProducts={initialMsfsProducts}
      initialForumPosts={initialForumPosts}
    />
  );
}
