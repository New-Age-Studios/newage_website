import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CookieConsent from "@/components/CookieConsent";
import HtmlLangSync from "@/components/HtmlLangSync";
import SiteChrome from "@/components/SiteChrome";
import { getDictionary } from "@/dictionaries";
import { assetPath, SITE_ORIGIN } from "@/lib/base-path";

export const dynamicParams = false;

export function generateStaticParams() {
  return [{ lang: "pt-br" }, { lang: "en" }];
}

export async function generateMetadata({ params }) {
  const { lang } = await params;
  return {
    metadataBase: new URL(SITE_ORIGIN),
    title: "New Age Studios | Flight Simulator & FiveM Development",
    description:
      "Premium Microsoft Flight Simulator sceneries & addons and FiveM maps & scripts crafted for immersion and performance.",
    alternates: {
      languages: {
        "pt-BR": assetPath("/pt-br/"),
        en: assetPath("/en/"),
      },
    },
    openGraph: {
      title: "New Age Studios | Flight Simulator & FiveM Development",
      description:
        "Premium Microsoft Flight Simulator sceneries & addons and FiveM maps & scripts.",
      siteName: "New Age Studios",
      locale: lang === "pt-br" ? "pt_BR" : "en_US",
    },
  };
}

export default async function LangLayout({ children, params }) {
  const { lang } = await params;
  if (!["pt-br", "en"].includes(lang)) notFound();
  const dict = await getDictionary(lang);

  return (
    <>
      <HtmlLangSync lang={lang} />
      <SiteChrome
        navbar={<Navbar lang={lang} dict={dict.navbar} />}
        footer={<Footer lang={lang} dict={dict.footer} />}
        cookieConsent={<CookieConsent lang={lang} />}
      >
        {children}
      </SiteChrome>
    </>
  );
}
