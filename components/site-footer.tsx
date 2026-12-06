import type { Dictionary, Locale } from "@/lib/i18n/config";
import { siteConfig } from "@/lib/site-config";

export function SiteFooter({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-5xl flex-col gap-3 px-5 py-10 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p>
          © {new Date().getFullYear()} {siteConfig.name[locale]} · {dict.footer.note}
        </p>
        <p className="text-xs">
          {siteConfig.email} · {dict.footer.rights}
        </p>
      </div>
    </footer>
  );
}
