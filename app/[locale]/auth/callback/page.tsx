import type { LocaleParams } from "@/lib/routing/types";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary, hasLocale } from "@/lib/i18n/config";

export default async function CallbackPage({ params }: LocaleParams) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const dict = getDictionary(locale);

  return (
    <div className="max-w-xl rounded-xl border border-line bg-surface p-8">
      <p className="text-xs uppercase tracking-[0.2em] text-accent">Auth callback</p>
      <h1 className="mt-4 text-2xl font-semibold">{dict.login.title}</h1>
      <p className="mt-4 text-sm leading-7 text-muted">{dict.login.mockHint}</p>
      <p className="mt-3 text-xs text-muted">
        学校统一认证接入后，回调由云主机服务端 /api/auth/callback 处理，此页仅作占位。
      </p>
      <Link
        href={`/${locale}`}
        className="mt-8 inline-block rounded-full border border-line px-5 py-2 text-sm transition-colors hover:border-accent hover:text-accent"
      >
        {dict.common.backHome}
      </Link>
    </div>
  );
}
