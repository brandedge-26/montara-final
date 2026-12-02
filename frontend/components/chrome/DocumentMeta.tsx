"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useApp } from "@/lib/state/AppContext";

const HTML_LANG: Record<string, string> = { zh: "zh-Hant", en: "en", ja: "ja", ko: "ko" };

export function DocumentMeta() {
  const { lang } = useApp();
  const pathname = usePathname();

  useEffect(() => {
    document.documentElement.lang = HTML_LANG[lang] ?? "zh-Hant";
  }, [lang]);

  useEffect(() => {
    document.body.dataset.page = pathname.startsWith("/product/") ? "product" : pathname === "/" ? "home" : "page";
  }, [pathname]);

  return null;
}
