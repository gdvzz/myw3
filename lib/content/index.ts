import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import hljs from "highlight.js";
import { Marked } from "marked";
import { markedHighlight } from "marked-highlight";
import { defaultLocale, type Locale } from "@/lib/i18n/config";
import type { AboutPage, Post, Project } from "./types";

const contentRoot = path.join(process.cwd(), "content");

const markdown = new Marked(
  markedHighlight({
    emptyLangClass: "hljs",
    langPrefix: "hljs language-",
    highlight(code: string, lang: string) {
      const language = lang && hljs.getLanguage(lang) ? lang : "plaintext";
      return hljs.highlight(code, { language }).value;
    },
  }),
);

export function renderMarkdown(source: string): string {
  return markdown.parse(source, { async: false }) as string;
}

function readRaw(locale: Locale, relative: string): string | null {
  const primary = path.join(contentRoot, locale, relative);
  if (fs.existsSync(primary)) return fs.readFileSync(primary, "utf8");
  if (locale !== defaultLocale) {
    const fallback = path.join(contentRoot, defaultLocale, relative);
    if (fs.existsSync(fallback)) return fs.readFileSync(fallback, "utf8");
  }
  return null;
}

function stringField(value: unknown, field: string, file: string): string {
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`Missing or invalid "${field}" in ${file}`);
  }
  return value.trim();
}

function optionalString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function stringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string" && Boolean(item.trim()));
}

function collectionFiles(collection: string, locale: Locale): string[] {
  const names = new Set<string>();
  for (const dirLocale of locale === defaultLocale ? [defaultLocale] : [locale, defaultLocale]) {
    const dir = path.join(contentRoot, dirLocale, collection);
    if (!fs.existsSync(dir)) continue;
    for (const name of fs.readdirSync(dir)) {
      if (name.endsWith(".md") || name.endsWith(".mdx")) names.add(name);
    }
  }
  return [...names].sort();
}

function parseEntry(locale: Locale, collection: string, file: string) {
  const raw = readRaw(locale, `${collection}/${file}`);
  if (!raw) return null;
  const parsed = matter(raw);
  if (parsed.data.draft === true) return null;
  return {
    slug: file.replace(/\.mdx?$/, ""),
    data: parsed.data as Record<string, unknown>,
    content: parsed.content,
    file: `${collection}/${file}`,
  };
}

export function getAbout(locale: Locale): AboutPage | null {
  const raw = readRaw(locale, "pages/about.md");
  if (!raw) return null;
  const { data, content } = matter(raw);
  return {
    title: stringField(data.title, "title", "pages/about.md"),
    subtitle: optionalString(data.summary),
    body: renderMarkdown(content),
  };
}

export function getProjects(locale: Locale): Project[] {
  const projects = collectionFiles("projects", locale)
    .map((file) => parseEntry(locale, "projects", file))
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null)
    .map((entry) => ({
      slug: entry.slug,
      title: stringField(entry.data.title, "title", entry.file),
      date: optionalString(entry.data.date),
      summary: optionalString(entry.data.summary),
      tags: stringArray(entry.data.tags),
      cover: optionalString(entry.data.cover),
      featured: entry.data.featured === true,
      link: optionalString(entry.data.link),
      year: optionalString(entry.data.year),
      role: optionalString(entry.data.role),
      order: typeof entry.data.order === "number" ? entry.data.order : 99,
      body: renderMarkdown(entry.content),
    }));

  return projects.sort((a, b) => {
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    if (a.order !== b.order) return a.order - b.order;
    return (b.date ?? "").localeCompare(a.date ?? "");
  });
}

export function getProject(locale: Locale, slug: string): Project | null {
  return getProjects(locale).find((project) => project.slug === slug) ?? null;
}

export function getPosts(locale: Locale): Post[] {
  const posts = collectionFiles("posts", locale)
    .map((file) => parseEntry(locale, "posts", file))
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null)
    .map((entry) => ({
      slug: entry.slug,
      title: stringField(entry.data.title, "title", entry.file),
      date: optionalString(entry.data.date),
      summary: optionalString(entry.data.summary),
      tags: stringArray(entry.data.tags),
      cover: optionalString(entry.data.cover),
      featured: entry.data.featured === true,
      body: renderMarkdown(entry.content),
    }));

  return posts.sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
}

export function getPost(locale: Locale, slug: string): Post | null {
  return getPosts(locale).find((post) => post.slug === slug) ?? null;
}

export function collectionSlugs(collection: "projects" | "posts"): string[] {
  const slugs = new Set<string>();
  for (const locale of ["zh", "en"] as Locale[]) {
    for (const file of collectionFiles(collection, locale)) {
      slugs.add(file.replace(/\.mdx?$/, ""));
    }
  }
  return [...slugs];
}

export function formatDate(date: string | undefined, locale: Locale): string {
  if (!date) return "";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return date;
  return new Intl.DateTimeFormat(locale === "zh" ? "zh-CN" : "en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}

export function readingMinutes(source: string): number {
  const text = source.replace(/<[^>]+>/g, " ");
  const cjk = (text.match(/[\u4e00-\u9fff]/g) ?? []).length;
  const words = (text.replace(/[\u4e00-\u9fff]/g, " ").match(/[A-Za-z0-9]+/g) ?? []).length;
  return Math.max(1, Math.round(cjk / 350 + words / 220));
}
