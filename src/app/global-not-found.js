import "@/styles/fonts.css";
import "@/styles/tailwind.css";
import "@/styles/theme.css";
import { assetPath, BASE_PATH, SITE_ORIGIN } from "@/lib/base-path";

export const metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  title: "404 | New Age Studios",
  description: "Page not found / Página não encontrada",
};

export default function GlobalNotFound() {
  const ptUrl = assetPath("/pt-br/");
  const enUrl = assetPath("/en/");

  // Smart client-side routing script for GitHub Pages static 404.html:
  // 1) Normalizes uppercase locales (/PT-BR/... -> /pt-br/...)
  // 2) Redirects legacy unprefixed paths (/docs, /support, /scripts, /flight-simulator, /forum, /admin, /cart, etc.)
  // 3) Forwards newly created dynamic product IDs (/pt-br/flight-simulator/<id> or /pt-br/scripts/<id>) to static /view/?id=<id>
  const smartFallbackScript = `(function(){try{var base=${JSON.stringify(BASE_PATH)};var p=window.location.pathname;var rel=base&&p.indexOf(base)===0?p.slice(base.length):p;var qs=window.location.search||'';var hash=window.location.hash||'';var localeMatch=rel.match(/^\\/(pt-br|en)(\\/.*)?$/i);if(localeMatch){var loc=localeMatch[1].toLowerCase();var rest=localeMatch[2]||'/';if(localeMatch[1]!==loc){window.location.replace(base+'/'+loc+rest+qs+hash);return}var msfsMatch=rest.match(/^\\/flight-simulator\\/([^\\/]+)\\/?$/);if(msfsMatch&&msfsMatch[1]!=='view'){window.location.replace(base+'/'+loc+'/flight-simulator/view/?id='+encodeURIComponent(msfsMatch[1])+hash);return}var fivemMatch=rest.match(/^\\/(scripts|products)\\/([^\\/]+)\\/?$/);if(fivemMatch&&fivemMatch[2]!=='view'){window.location.replace(base+'/'+loc+'/scripts/view/?id='+encodeURIComponent(fivemMatch[2])+hash);return}return}var known=/^\\/(docs|support|scripts|products|flight-simulator|forum|admin|cart|success|showcase|terms|privacy|refunds|tebex-callback)(\\/|$)/i;if(known.test(rel)){var cm=document.cookie.match(/(?:^|; )NEXT_LOCALE=([^;]*)/);var saved=cm?decodeURIComponent(cm[1]).toLowerCase():'';var targetLoc=(saved==='pt-br'||saved==='en')?saved:(((navigator.language||'').toLowerCase().indexOf('pt')===0)?'pt-br':'en');var suffix=rel.endsWith('/')?rel:(rel+'/');window.location.replace(base+'/'+targetLoc+suffix+qs+hash);return}}catch(e){}})();`;

  return (
    <html lang="en" suppressHydrationWarning>
      <body
        style={{
          background: "#141414",
          minHeight: "100vh",
          fontFamily: "'Inter', sans-serif",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "24px",
        }}
      >
        <script dangerouslySetInnerHTML={{ __html: smartFallbackScript }} />
        <div
          className="max-w-md w-full rounded-2xl p-8 text-center"
          style={{
            background: "#191919",
            border: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          <p className="text-xs font-extrabold uppercase tracking-widest text-[#f97316] mb-2">
            404
          </p>
          <h1
            className="text-2xl font-extrabold text-white mb-2"
            style={{ fontFamily: "'Barlow', sans-serif" }}
          >
            Página não encontrada / Page not found
          </h1>
          <p className="text-sm text-white/50 mb-6 leading-relaxed">
            O link que você acessou não existe ou foi movido.
          </p>
          <div className="flex gap-3 justify-center">
            <a
              href={ptUrl}
              className="flex-1 py-3 px-4 rounded-xl text-sm font-bold text-white transition-all hover:brightness-110"
              style={{ background: "#f97316" }}
            >
              Início (PT-BR)
            </a>
            <a
              href={enUrl}
              className="flex-1 py-3 px-4 rounded-xl text-sm font-bold text-white transition-all hover:bg-white/10"
              style={{
                background: "rgba(255,255,255,0.07)",
                border: "1px solid rgba(255,255,255,0.12)",
              }}
            >
              Home (EN)
            </a>
          </div>
        </div>
      </body>
    </html>
  );
}
