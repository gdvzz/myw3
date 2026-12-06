/**
 * 站点地址与子路径的统一来源，避免 sitemap / robots / canonical 各写一套。
 *
 * - NEXT_PUBLIC_SITE_URL：站点完整地址，默认 https://gdvzz.com；含子路径时自动识别。
 * - NEXT_BASE_PATH / NEXT_PUBLIC_BASE_PATH：可选，手动覆盖子路径（例如 /myw3）。
 */
const rawSiteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://gdvzz.com").replace(/\/+$/, "");
const rawBasePath = (process.env.NEXT_BASE_PATH || process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/+$/, "");

const parsed = new URL(rawSiteUrl);

/** 源站，例如 https://gdvzz.github.io */
export const siteOrigin = parsed.origin;

/** 子路径，例如 /myw3；根路径部署时为 "" */
export const basePath = rawBasePath || parsed.pathname.replace(/\/+$/, "");

/** 完整站点地址，例如 https://gdvzz.github.io/myw3 */
export const siteUrl = `${siteOrigin}${basePath}`;

/** 在路径前拼接子路径 */
export function withBasePath(path: string): string {
  return `${basePath}${path.startsWith("/") ? path : `/${path}`}`;
}

/** 拼接完整绝对地址 */
export function absoluteUrl(path: string): string {
  return `${siteUrl}${path.startsWith("/") ? path : `/${path}`}`;
}
