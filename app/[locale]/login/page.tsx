import type { LocaleParams } from "@/lib/routing/types";
import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { LoginForm } from "@/components/login-form";
import { Reveal } from "@/components/reveal";
import { getDictionary, hasLocale } from "@/lib/i18n/config";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(locale)) return {};
  return { title: getDictionary(locale).login.title, robots: { index: false, follow: false } };
}

export default async function LoginPage({ params }: LocaleParams) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const dict = getDictionary(locale);

  return (
    <Reveal>
      <article className="max-w-xl">
        <header className="mb-10 border-b border-line pb-8">
          <p className="text-[11px] uppercase tracking-[0.3em] text-accent">Auth</p>
          <h1 className="mt-5 text-3xl font-semibold tracking-tight">{dict.login.title}</h1>
          <p className="mt-3 text-sm leading-7 text-muted">{dict.login.subtitle}</p>
        </header>
        <Suspense fallback={<div className="h-64 animate-pulse rounded-xl border border-line bg-surface" />}>
          <LoginForm locale={locale} dict={dict} />
        </Suspense>
      </article>
    </Reveal>
  );
}
