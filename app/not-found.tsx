import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center px-6 text-center">
      <p className="text-sm tracking-[0.3em] text-accent">404</p>
      <h1 className="mt-5 text-3xl font-semibold tracking-tight">页面不存在 / Page not found</h1>
      <p className="mt-3 text-sm text-muted">你访问的页面可能已被移动或删除。</p>
      <Link
        href="/zh"
        className="mt-9 rounded-full border border-line bg-surface px-6 py-2.5 text-sm transition-colors hover:border-accent hover:text-accent"
      >
        返回首页 / Back home
      </Link>
    </main>
  );
}
