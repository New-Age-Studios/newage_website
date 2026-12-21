import Link from "next/link";

export default function LangNotFound() {
  return (
    <div
      className="min-h-screen flex items-center justify-center px-6"
      style={{
        background: "#141414",
        paddingTop: 80,
        fontFamily: "'Inter', sans-serif",
      }}
    >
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
        <p className="text-sm text-white/50 mb-6">
          O endereço solicitado não foi encontrado.
        </p>
        <div className="flex gap-3 justify-center">
          <Link
            href="/pt-br/"
            className="flex-1 py-3 px-4 rounded-xl text-sm font-bold text-white transition-all hover:brightness-110"
            style={{ background: "#f97316" }}
          >
            Início (PT-BR)
          </Link>
          <Link
            href="/en/"
            className="flex-1 py-3 px-4 rounded-xl text-sm font-bold text-white transition-all hover:bg-white/10"
            style={{
              background: "rgba(255,255,255,0.07)",
              border: "1px solid rgba(255,255,255,0.12)",
            }}
          >
            Home (EN)
          </Link>
        </div>
      </div>
    </div>
  );
}
