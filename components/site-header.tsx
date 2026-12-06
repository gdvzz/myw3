"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { getAuthProvider, notifyAuthChange } from "@/lib/auth";
import type { Session } from "@/lib/auth/types";
import type { Dictionary, Locale } from "@/lib/i18n/config";
import { siteConfig } from "@/lib/site-config";

const themeListeners = new Set<() => void>();

function subscribeTheme(listener: () => void) {
  themeListeners.add(listener);
  return () => {
    themeListeners.delete(listener);
  };
}

function getThemeSnapshot(): "light" | "dark" {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

function getServerThemeSnapshot(): "light" | "dark" {
  return "light";
}

export function SiteHeader({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const pathname = usePathname();
  const router = useRouter();
  const theme = useSyncExternalStore(subscribeTheme, getThemeSnapshot, getServerThemeSnapshot);
  const [session, setSession] = useState<Session | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    let active = true;
    const load = () => {
      getAuthProvider()
        .getSession()
        .then((value) => {
          if (active) setSession(value);
        });
    };
    load();
    window.addEventListener("myw3:auth-change", load);
    return () => {
      active = false;
      window.removeEventListener("myw3:auth-change", load);
    };
  }, [pathname]);

  const links = [
    { href: `/${locale}`, label: dict.nav.home, key: "home" },
    { href: `/${locale}/about`, label: dict.nav.about, key: "about" },
    { href: `/${locale}/projects`, label: dict.nav.projects, key: "projects" },
    { href: `/${locale}/posts`, label: dict.nav.posts, key: "posts" },
    { href: `/${locale}/contact`, label: dict.nav.contact, key: "contact" },
  ];

  const isActive = (href: string) => {
    if (href === `/${locale}`) return pathname === href;
    return pathname.startsWith(href);
  };

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    window.localStorage.setItem("site-theme", next);
    themeListeners.forEach((listener) => listener());
  };

  const switchLocale = () => {
    const target = locale === "zh" ? "en" : "zh";
    const parts = pathname.split("/");
    const index = parts.findIndex((part) => part === locale);
    const nextPath = index >= 0 ? parts.map((part, i) => (i === index ? target : part)).join("/") : `/${target}`;
    window.localStorage.setItem("site-locale", target);
    router.push(nextPath || `/${target}`);
  };

  const handleAuth = async () => {
    const provider = getAuthProvider();
    if (session) {
      await provider.signOut();
      setSession(null);
      notifyAuthChange();
      router.refresh();
      return;
    }
    const url = await provider.getLoginUrl(pathname, locale);
    if (/^https?:\/\//.test(url)) window.location.assign(url);
    else router.push(url);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-bg/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-5xl items-center gap-6 px-5 sm:px-8">
        <Link href={`/${locale}`} className="shrink-0 text-[15px] font-semibold tracking-tight">
          {siteConfig.name[locale]}
        </Link>

        <nav className="hidden flex-1 items-center gap-6 text-sm text-muted md:flex" aria-label="Main">
          {links.map((link) => (
            <Link
              key={link.key}
              href={link.href}
              className={`transition-colors hover:text-fg ${isActive(link.href) ? "text-fg" : ""}`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={switchLocale}
            className="rounded-full px-2.5 py-1.5 text-xs text-muted transition-colors hover:bg-surface hover:text-fg"
            aria-label={dict.common.language}
          >
            {locale === "zh" ? "EN" : "中"}
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            className="rounded-full px-2.5 py-1.5 text-sm text-muted transition-colors hover:bg-surface hover:text-fg"
            aria-label={dict.common.theme}
            title={theme === "dark" ? dict.common.light : dict.common.dark}
          >
            {theme === "dark" ? "☀" : "☾"}
          </button>
          <button
            type="button"
            onClick={handleAuth}
            className="rounded-full border border-line px-3 py-1.5 text-xs transition-colors hover:border-accent hover:text-accent"
          >
            {session ? dict.nav.logout : dict.nav.login}
          </button>
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            className="rounded-full px-2 py-1.5 text-sm text-muted md:hidden"
            aria-label={dict.common.toggleMenu}
            aria-expanded={menuOpen}
          >
            ☰
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav className="border-t border-line bg-surface px-5 py-3 md:hidden" aria-label="Mobile">
          <div className="mx-auto flex max-w-5xl flex-col">
            {links.map((link) => (
              <Link
                key={link.key}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className={`py-2 text-sm ${isActive(link.href) ? "text-accent" : "text-muted"}`}
              >
                {link.label}
              </Link>
            ))}
            <Link
              href={`/${locale}/account`}
              onClick={() => setMenuOpen(false)}
              className="py-2 text-sm text-muted"
            >
              {dict.nav.account}
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
