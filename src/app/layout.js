import "@/styles/fonts.css";
import "@/styles/tailwind.css";
import "@/styles/theme.css";
import ClerkProviderWrapper from "@/components/ClerkProviderWrapper";
import { CurrencyProvider } from "@/components/CurrencyProvider";
import { BASE_PATH, SITE_ORIGIN } from "@/lib/base-path";

export const metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  title: "New Age Studios | Flight Simulator & FiveM Development",
  description:
    "Premium Microsoft Flight Simulator sceneries & addons and FiveM maps & scripts crafted for immersion and performance.",
  openGraph: {
    title: "New Age Studios | Flight Simulator & FiveM Development",
    description:
      "Premium Microsoft Flight Simulator sceneries & addons and FiveM maps & scripts.",
    siteName: "New Age Studios",
  },
  twitter: {
    card: "summary_large_image",
    title: "New Age Studios | Flight Simulator & FiveM Development",
    description:
      "Premium Microsoft Flight Simulator sceneries & addons and FiveM maps & scripts.",
  },
};

const bootScript = `(function(){try{var base=${JSON.stringify(BASE_PATH)};var p=window.location.pathname;var rel=base&&p.indexOf(base)===0?p.slice(base.length):p;if(rel==='/pt-br'||rel.indexOf('/pt-br/')===0){document.documentElement.lang='pt-BR'}else if(rel==='/en'||rel.indexOf('/en/')===0){document.documentElement.lang='en'}}catch(e){}})()`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className="select-none"
        style={{
          background: "#141414",
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
        <ClerkProviderWrapper>
          <CurrencyProvider>{children}</CurrencyProvider>
        </ClerkProviderWrapper>
      </body>
    </html>
  );
}
