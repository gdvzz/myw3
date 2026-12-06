import type { RootLayoutProps } from "@/lib/routing/types";
import type { Metadata } from "next";
import "highlight.js/styles/github.css";
import "./globals.css";
import { siteOrigin } from "@/lib/site-url";

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin),
  title: { default: "个人网站", template: "%s" },
  description: "个人简介、项目成果与文章。",
  openGraph: {
    type: "website",
    siteName: "个人网站",
    locale: "zh_CN",
  },
  robots: { index: true, follow: true },
};

// 在绘制前应用主题，避免亮/暗切换时出现闪烁。
const themeInit = `(function(){try{var t=localStorage.getItem('site-theme');if(t!=='light'&&t!=='dark'){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}document.documentElement.dataset.theme=t;}catch(e){}})();`;

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="zh" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
      </head>
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
