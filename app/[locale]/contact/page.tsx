import type { LocaleParams } from "@/lib/routing/types";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Reveal } from "@/components/reveal";
import { getDictionary, hasLocale } from "@/lib/i18n/config";
import { siteConfig } from "@/lib/site-config";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(locale)) return {};
  return { title: getDictionary(locale).contact.title };
}

export default async function ContactPage({ params }: LocaleParams) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const dict = getDictionary(locale);

  return (
    <Reveal>
      <article>
        <header className="border-b border-line pb-10">
          <p className="text-[11px] uppercase tracking-[0.3em] text-accent">Contact</p>
          <h1 className="mt-5 text-3xl font-semibold tracking-tight sm:text-4xl">{dict.contact.title}</h1>
          <p className="mt-3 text-sm text-muted">{dict.contact.subtitle}</p>
        </header>

        <div className="mt-12 grid gap-10 sm:grid-cols-2">
          <section>
            <h2 className="text-xs uppercase tracking-[0.2em] text-muted">{dict.contact.email}</h2>
            <a href={`mailto:${siteConfig.email}`} className="mt-4 inline-block text-xl font-medium text-accent">
              {siteConfig.email}
            </a>
          </section>
          <section>
            <h2 className="text-xs uppercase tracking-[0.2em] text-muted">{dict.contact.links}</h2>
            <ul className="mt-4 space-y-3">
              {siteConfig.links.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[15px] transition-colors hover:text-accent"
                  >
                    {link.label} ↗
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </div>
        <p className="mt-16 text-xs text-muted">{dict.contact.note}</p>
      </article>
    </Reveal>
  );
}
