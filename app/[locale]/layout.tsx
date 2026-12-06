import type { LocaleParams } from "@/lib/routing/types";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LocaleSync } from "@/components/locale-sync";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getDictionary, hasLocale, locales } from "@/lib/i18n/config";
import { siteConfig } from "@/lib/site-config";
import { basePath } from "@/lib/site-url";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(locale)) return {};
  const name = siteConfig.name[locale];
  return {
    title: {
      default: `${name} — ${siteConfig.role[locale]}`,
      template: `%s | ${name}`,
    },
    description: siteConfig.tagline[locale],
    alternates: {
      canonical: `${basePath}/${locale}`,
      languages: { "zh-CN": `${basePath}/zh`, "en-US": `${basePath}/en` },
    },
    openGraph: {
      locale: locale === "zh" ? "zh_CN" : "en_US",
      title: `${name} — ${siteConfig.role[locale]}`,
      description: siteConfig.tagline[locale],
    },
  };
}

export default async function LocaleLayout({ children, params }: LocaleParams) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const dict = getDictionary(locale);

  return (
    <>
      <LocaleSync locale={locale} />
      <SiteHeader locale={locale} dict={dict} />
      <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-14 sm:px-8 sm:py-20">{children}</main>
      <SiteFooter locale={locale} dict={dict} />
    </>
  );
}
