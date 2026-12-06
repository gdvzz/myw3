import type { LocaleParams } from "@/lib/routing/types";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Reveal } from "@/components/reveal";
import { getAbout } from "@/lib/content";
import { getDictionary, hasLocale } from "@/lib/i18n/config";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(locale)) return {};
  return { title: getDictionary(locale).about.title };
}

export default async function AboutPage({ params }: LocaleParams) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const about = getAbout(locale);

  return (
    <Reveal>
      <article>
        <header className="border-b border-line pb-10">
          <p className="text-[11px] uppercase tracking-[0.3em] text-accent">About</p>
          <h1 className="mt-5 text-3xl font-semibold tracking-tight sm:text-4xl">{dict.about.title}</h1>
          <p className="mt-3 text-sm text-muted">{dict.about.subtitle}</p>
        </header>
        {about ? (
          <div className="prose mt-10 max-w-3xl">
            <h2>{about.title}</h2>
            {about.subtitle && <p>{about.subtitle}</p>}
            <div dangerouslySetInnerHTML={{ __html: about.body }} />
          </div>
        ) : (
          <p className="mt-10 text-sm text-muted">content/{locale}/pages/about.md</p>
        )}
      </article>
    </Reveal>
  );
}
