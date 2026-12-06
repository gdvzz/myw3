import type { SlugParams } from "@/lib/routing/types";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Reveal } from "@/components/reveal";
import { formatDate, getProject, collectionSlugs } from "@/lib/content";
import { getDictionary, hasLocale, locales } from "@/lib/i18n/config";

export function generateStaticParams() {
  return locales.flatMap((locale) => collectionSlugs("projects").map((slug) => ({ locale, slug })));
}

export async function generateMetadata({ params }: SlugParams): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!hasLocale(locale)) return {};
  const project = getProject(locale, slug);
  return { title: project?.title ?? "404", description: project?.summary };
}

export default async function ProjectPage({ params }: SlugParams) {
  const { locale, slug } = await params;
  if (!hasLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const project = getProject(locale, slug);
  if (!project) notFound();

  return (
    <Reveal>
      <article>
        <Link href={`/${locale}/projects`} className="text-xs text-muted transition-colors hover:text-accent">
          ← {dict.projects.back}
        </Link>
        <header className="mt-8 border-b border-line pb-10">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{project.title}</h1>
          <p className="mt-4 text-sm leading-7 text-muted">{project.summary}</p>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-xs text-muted">
            <span>{project.year ?? formatDate(project.date, locale)}</span>
            {project.role && <span>{project.role}</span>}
            {project.link && (
              <a href={project.link} target="_blank" rel="noopener noreferrer" className="hover:text-accent">
                Link ↗
              </a>
            )}
          </div>
        </header>
        <div className="prose mt-10 max-w-3xl" dangerouslySetInnerHTML={{ __html: project.body }} />
      </article>
    </Reveal>
  );
}
