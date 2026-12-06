import type { LocaleParams } from "@/lib/routing/types";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Reveal } from "@/components/reveal";
import { formatDate, getPosts, getProjects } from "@/lib/content";
import { getDictionary, hasLocale } from "@/lib/i18n/config";
import { siteConfig } from "@/lib/site-config";

export default async function HomePage({ params }: LocaleParams) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const projects = getProjects(locale).filter((project) => project.featured).slice(0, 3);
  const posts = getPosts(locale).slice(0, 3);

  return (
    <div className="relative">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 right-0 h-80 w-80 rounded-full bg-accent-soft opacity-70 blur-3xl"
      />
      <Reveal>
        <section className="relative pb-20 sm:pb-28">
          <p className="text-[11px] font-medium uppercase tracking-[0.3em] text-accent">{dict.home.kicker}</p>
          <h1 className="mt-7 text-4xl font-semibold tracking-tight sm:text-6xl">{siteConfig.name[locale]}</h1>
          <p className="mt-4 text-lg text-muted sm:text-2xl">{siteConfig.role[locale]}</p>
          <p className="mt-6 max-w-2xl text-[15px] leading-8 text-muted">{siteConfig.tagline[locale]}</p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link
              href={`/${locale}/projects`}
              className="rounded-full bg-accent px-6 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90"
            >
              {dict.home.ctaProjects}
            </Link>
            <Link
              href={`/${locale}/posts`}
              className="rounded-full border border-line px-6 py-2.5 text-sm transition-colors hover:border-accent hover:text-accent"
            >
              {dict.home.ctaPosts}
            </Link>
          </div>
          <div className="mt-14 flex items-center gap-2 text-xs text-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            {dict.home.available} · {siteConfig.location[locale]}
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="border-t border-line py-14">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-xl font-semibold tracking-tight">{dict.home.featuredProjects}</h2>
            <Link href={`/${locale}/projects`} className="text-xs text-muted transition-colors hover:text-accent">
              {dict.home.viewAllProjects} →
            </Link>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => (
              <Link
                key={project.slug}
                href={`/${locale}/projects/${project.slug}`}
                className="group rounded-xl border border-line bg-surface p-6 transition-colors hover:border-accent"
              >
                <div className="flex items-center justify-between text-[11px] text-muted">
                  <span>{project.year ?? formatDate(project.date, locale)}</span>
                  <span className="transition-transform group-hover:translate-x-0.5">↗</span>
                </div>
                <h3 className="mt-5 text-base font-medium">{project.title}</h3>
                <p className="mt-2 line-clamp-2 text-sm leading-7 text-muted">{project.summary}</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {project.tags?.map((tag) => (
                    <span key={tag} className="rounded-full bg-code-bg px-2.5 py-1 text-[10px] text-muted">
                      {tag}
                    </span>
                  ))}
                </div>
              </Link>
            ))}
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="border-t border-line py-14">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-xl font-semibold tracking-tight">{dict.home.featuredPosts}</h2>
            <Link href={`/${locale}/posts`} className="text-xs text-muted transition-colors hover:text-accent">
              {dict.home.viewAllPosts} →
            </Link>
          </div>
          <div className="mt-6 divide-y divide-line">
            {posts.map((post) => (
              <Link
                key={post.slug}
                href={`/${locale}/posts/${post.slug}`}
                className="group flex flex-col gap-2 py-5 sm:flex-row sm:items-baseline sm:gap-8"
              >
                <span className="w-28 shrink-0 text-xs text-muted">{formatDate(post.date, locale)}</span>
                <span className="text-[15px] font-medium transition-colors group-hover:text-accent">{post.title}</span>
                <span className="ml-auto hidden text-xs text-muted sm:block">↗</span>
              </Link>
            ))}
          </div>
        </section>
      </Reveal>
    </div>
  );
}
