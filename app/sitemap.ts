import type { MetadataRoute } from "next";
import { getPosts, getProjects } from "@/lib/content";
import { locales } from "@/lib/i18n/config";
import { siteUrl } from "@/lib/site-url";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [{ url: siteUrl, changeFrequency: "monthly", priority: 0.8 }];

  for (const locale of locales) {
    const prefix = `${siteUrl}/${locale}`;
    for (const path of ["", "/about", "/projects", "/posts", "/contact"]) {
      entries.push({
        url: `${prefix}${path}`,
        lastModified: new Date("2026-01-01"),
        changeFrequency: path === "" ? "weekly" : "monthly",
        priority: path === "" ? 1 : 0.7,
      });
    }
    for (const project of getProjects(locale)) {
      entries.push({ url: `${prefix}/projects/${project.slug}`, changeFrequency: "monthly", priority: 0.6 });
    }
    for (const post of getPosts(locale)) {
      entries.push({
        url: `${prefix}/posts/${post.slug}`,
        lastModified: post.date ? new Date(post.date) : undefined,
        changeFrequency: "yearly",
        priority: 0.5,
      });
    }
  }

  return entries;
}
