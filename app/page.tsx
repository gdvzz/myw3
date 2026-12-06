import Link from "next/link";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const localeRedirect = `(function(){try{var saved=localStorage.getItem('site-locale');var lang=saved||(navigator.language||'').toLowerCase().startsWith('zh')?'zh':'en';if(lang!=='zh'&&lang!=='en')lang='zh';location.replace('${basePath}/'+lang);}catch(e){}})();`;

export default function RootPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center px-6 text-center">
      <p className="text-xs uppercase tracking-[0.25em] text-muted">Personal site</p>
      <h1 className="mt-6 text-4xl font-semibold tracking-tight">选择语言 / Choose language</h1>
      <div className="mt-10 flex gap-4">
        <Link
          href="/zh"
          className="rounded-full border border-line bg-surface px-7 py-3 text-sm font-medium transition-colors hover:border-accent hover:text-accent"
        >
          简体中文
        </Link>
        <Link
          href="/en"
          className="rounded-full border border-line bg-surface px-7 py-3 text-sm font-medium transition-colors hover:border-accent hover:text-accent"
        >
          English
        </Link>
      </div>
      <p className="mt-8 text-sm text-muted">将根据浏览器语言自动跳转。</p>
      <script dangerouslySetInnerHTML={{ __html: localeRedirect }} />
    </main>
  );
}
