"use client";

import { useEffect } from "react";
import type { Locale } from "@/lib/i18n/config";

export function LocaleSync({ locale }: { locale: Locale }) {
  useEffect(() => {
    document.documentElement.lang = locale === "zh" ? "zh-CN" : "en";
    try {
      window.localStorage.setItem("site-locale", locale);
    } catch {
      // 隐私模式下忽略
    }
  }, [locale]);

  return null;
}
