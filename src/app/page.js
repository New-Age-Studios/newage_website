import Link from "next/link";
import { assetPath } from "@/lib/base-path";

export default function RootRedirectPage() {
  const ptUrl = assetPath("/pt-br/");
  const enUrl = assetPath("/en/");
  const redirectScript = `(function(){try{var m=document.cookie.match(/(?:^|; )NEXT_LOCALE=([^;]*)/);var saved=m?decodeURIComponent(m[1]).toLowerCase():'';if(saved==='pt-br'){window.location.replace(${JSON.stringify(ptUrl)}+window.location.search+window.location.hash);return}if(saved==='en'){window.location.replace(${JSON.stringify(enUrl)}+window.location.search+window.location.hash);return}var langs=navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||''];var target=${JSON.stringify(enUrl)};for(var i=0;i<langs.length;i++){var l=String(langs[i]||'').toLowerCase();if(l.indexOf('pt')===0){target=${JSON.stringify(ptUrl)};break}if(l.indexOf('en')===0){target=${JSON.stringify(enUrl)};break}}window.location.replace(target+window.location.search+window.location.hash)}catch(e){window.location.replace(${JSON.stringify(enUrl)})}})();`;

  return (
    <main
      className="min-h-screen flex items-center justify-center px-6"
      style={{ background: "#141414", fontFamily: "'Inter', sans-serif" }}
    >
      <script dangerouslySetInnerHTML={{ __html: redirectScript }} />
      <noscript>
        <meta httpEquiv="refresh" content={`0;url=${enUrl}`} />
      </noscript>
      <div
        className="max-w-md w-full rounded-2xl p-8 text-center"
        style={{
          background: "#191919",
          border: "1px solid rgba(255,255,255,0.08)",
        }}
      >
        <img
          src={assetPath("/na-studios.svg")}
          alt="New Age Studios"
          className="h-12 mx-auto mb-6 object-contain"
          style={{ filter: "brightness(0) invert(1)" }}
        />
        <h1
          className="text-2xl font-extrabold text-white mb-2"
          style={{ fontFamily: "'Barlow', sans-serif" }}
        >
          New Age Studios
        </h1>
        <p className="text-sm text-white/50 mb-6">
          Choose your language / Escolha seu idioma
        </p>
        <div className="flex gap-3 justify-center">
          <Link
            href="/pt-br/"
            className="flex-1 py-3 px-4 rounded-xl text-sm font-bold text-white transition-all hover:brightness-110"
            style={{ background: "#f97316" }}
          >
            Português (BR)
          </Link>
          <Link
            href="/en/"
            className="flex-1 py-3 px-4 rounded-xl text-sm font-bold text-white transition-all hover:bg-white/10"
            style={{
              background: "rgba(255,255,255,0.07)",
              border: "1px solid rgba(255,255,255,0.12)",
            }}
          >
            English
          </Link>
        </div>
      </div>
    </main>
  );
}
