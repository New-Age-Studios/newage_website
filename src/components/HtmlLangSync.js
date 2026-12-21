"use client";

import { useEffect } from "react";

export default function HtmlLangSync({ lang }) {
  useEffect(() => {
    document.documentElement.lang = lang === "pt-br" ? "pt-BR" : "en";
  }, [lang]);

  return null;
}
