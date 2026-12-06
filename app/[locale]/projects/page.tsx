import type { LocaleParams } from "@/lib/routing/types";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Reveal } from "@/components/reveal";
import { formatDate, getProjects } from "@/lib/content";
import { getDictionary, hasLocale } from "@/lib/i18n/config";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(locale)) return {};
  return { title: getDictionary(locale).projects.title };
}

export default async function ProjectsPage({ params }: LocaleParams) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const projects = getProjects(locale);

  return (
    <Reveal>
      <article>
        <header className="border-b border-line pb-10">
          <p className="text-[11px] uppercase tracking-[0.3em] text-accent">Projects</p>
          <h1 className="mt-5 text-3xl font-semibold tracking-tight sm:text-4xl">{dict.projects.title}</h1>
          <p className="mt-3 text-sm text-muted">{dict.projects.subtitle}</p>
        </header>
        {projects.length === 0 ? (
          <p className="mt-12 text-sm text-muted">{dict.projects.empty}</p>
        ) : (
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {projects.map((project) => (
              <Link
                key={project.slug}
                href={`/${locale}/projects/${project.slug}`}
                className="group flex flex-col rounded-xl border border-line bg-surface p-6 transition-colors hover:border-accent"
              >
                <div className="flex items-center justify-between text-[11px] text-muted">
                  <span>{project.year ?? formatDate(project.date, locale)}</span>
                  <span>{project.role}</span>
                </div>
                <h2 className="mt-5 text-lg font-medium transition-colors group-hover:text-accent">{project.title}</h2>
                <p className="mt-2 text-sm leading-7 text-muted">{project.summary}</p>
                <div className="mt-auto flex flex-wrap gap-2 pt-6">
                  {project.tags?.map((tag) => (
                    <span key={tag} className="rounded-full bg-code-bg px-2.5 py-1 text-[10px] text-muted">
                      {tag}
                    </span>
                  ))}
                </div>
              </Link>
            ))}
          </div>
        )}
      </article>
    </Reveal>
  );
}
