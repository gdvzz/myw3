import type { Locale } from "@/lib/i18n/config";

/** 网站基础信息：当前为占位符，可直接修改此文件替换真实资料。 */
export const siteConfig = {
  name: { zh: "你的姓名", en: "Your Name" } satisfies Record<Locale, string>,
  role: { zh: "你的身份 / 职称", en: "Your Title" } satisfies Record<Locale, string>,
  tagline: {
    zh: "用一句话介绍你的研究方向与兴趣。",
    en: "One line about your research and interests.",
  } satisfies Record<Locale, string>,
  location: { zh: "中国 · 你的城市", en: "Your City, China" } satisfies Record<Locale, string>,
  email: "you@example.com",
  links: [
    { label: "GitHub", href: "https://github.com/" },
    { label: "Google Scholar", href: "https://scholar.google.com/" },
  ],
} as const;
