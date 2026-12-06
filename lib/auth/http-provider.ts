import { defaultLocale, type Locale } from "@/lib/i18n/config";
import type { AuthProvider, Role, Session } from "./types";

/**
 * 服务端认证模式的客户端实现：会话由云主机上的 Node 服务通过签名 Cookie 维护。
 * 学校统一认证的具体协议只在服务端 auth provider 中替换，前端无需改动。
 */
export class HttpAuthProvider implements AuthProvider {
  readonly name = "school";

  async getSession(): Promise<Session | null> {
    try {
      const response = await fetch("/api/auth/session", { cache: "no-store" });
      if (!response.ok) return null;
      const data = (await response.json()) as { session?: Session | null };
      return data.session ?? null;
    } catch {
      return null;
    }
  }

  async getLoginUrl(next?: string, locale: Locale = defaultLocale): Promise<string> {
    try {
      const query = new URLSearchParams({ next: next ?? `/${locale}` });
      const response = await fetch(`/api/auth/login-url?${query.toString()}`, { cache: "no-store" });
      if (response.ok) {
        const data = (await response.json()) as { url?: string };
        if (data.url) return data.url;
      }
    } catch {
      // 回退到本地登录页，保证界面可用
    }
    return `/${locale}/login${next ? `?next=${encodeURIComponent(next)}` : ""}`;
  }

  async signIn(displayName = "演示用户", role: Role = "guest"): Promise<Session> {
    // 当前服务端仍是演示 provider；接入学校统一认证后此方法将由浏览器跳转代替。
    const response = await fetch("/api/auth/mock-login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ displayName, role }),
    });
    if (!response.ok) throw new Error("Sign-in failed");
    const data = (await response.json()) as { session: Session };
    return data.session;
  }

  async signOut(): Promise<void> {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => undefined);
  }
}
