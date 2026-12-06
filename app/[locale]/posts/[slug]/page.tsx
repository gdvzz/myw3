import type { SlugParams } from "@/lib/routing/types";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Reveal } from "@/components/reveal";
import { collectionSlugs, formatDate, getPost, readingMinutes } from "@/lib/content";
import { getDictionary, hasLocale, locales } from "@/lib/i18n/config";

export function generateStaticParams() {
  return locales.flatMap((locale) => collectionSlugs("posts").map((slug) => ({ locale, slug })));
}

export async function generateMetadata({ params }: SlugParams): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!hasLocale(locale)) return {};
  const post = getPost(locale, slug);
  return { title: post?.title ?? "404", description: post?.summary };
}

export default async function PostPage({ params }: SlugParams) {
  const { locale, slug } = await params;
  if (!hasLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const post = getPost(locale, slug);
  if (!post) notFound();

  return (
    <Reveal>
      <article>
        <Link href={`/${locale}/posts`} className="text-xs text-muted transition-colors hover:text-accent">
          ← {dict.posts.back}
        </Link>
        <header className="mt-8 border-b border-line pb-10">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{post.title}</h1>
          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted">
            <span>{formatDate(post.date, locale)}</span>
            <span>
              {readingMinutes(post.body)} {dict.posts.minRead}
            </span>
          </div>
        </header>
        <div className="prose mt-10 max-w-3xl" dangerouslySetInnerHTML={{ __html: post.body }} />
      </article>
    </Reveal>
  );
}
