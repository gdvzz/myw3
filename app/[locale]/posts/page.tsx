import type { LocaleParams } from "@/lib/routing/types";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Reveal } from "@/components/reveal";
import { formatDate, getPosts } from "@/lib/content";
import { getDictionary, hasLocale } from "@/lib/i18n/config";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(locale)) return {};
  return { title: getDictionary(locale).posts.title };
}

export default async function PostsPage({ params }: LocaleParams) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const posts = getPosts(locale);

  return (
    <Reveal>
      <article>
        <header className="border-b border-line pb-10">
          <p className="text-[11px] uppercase tracking-[0.3em] text-accent">Writing</p>
          <h1 className="mt-5 text-3xl font-semibold tracking-tight sm:text-4xl">{dict.posts.title}</h1>
          <p className="mt-3 text-sm text-muted">{dict.posts.subtitle}</p>
        </header>
        {posts.length === 0 ? (
          <p className="mt-12 text-sm text-muted">{dict.posts.empty}</p>
        ) : (
          <div className="mt-8 divide-y divide-line">
            {posts.map((post) => (
              <Link
                key={post.slug}
                href={`/${locale}/posts/${post.slug}`}
                className="group block py-7 transition-colors"
              >
                <div className="flex items-center gap-4 text-xs text-muted">
                  <span>{formatDate(post.date, locale)}</span>
                  {post.tags?.map((tag) => (
                    <span key={tag} className="rounded-full bg-code-bg px-2 py-0.5 text-[10px]">
                      {tag}
                    </span>
                  ))}
                </div>
                <h2 className="mt-3 text-lg font-medium transition-colors group-hover:text-accent">{post.title}</h2>
                <p className="mt-2 text-sm leading-7 text-muted">{post.summary}</p>
              </Link>
            ))}
          </div>
        )}
      </article>
    </Reveal>
  );
}
