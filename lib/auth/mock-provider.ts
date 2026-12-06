import { defaultLocale, type Locale } from "@/lib/i18n/config";
import type { AuthProvider, Role, Session } from "./types";

const STORAGE_KEY = "myw3.mock-session";
const ROLES: Role[] = ["guest", "student", "teacher", "admin"];

/** 一期使用的演示认证：会话保存在浏览器本地，不连接任何真实账号系统。 */
export class MockAuthProvider implements AuthProvider {
  readonly name = "mock";

  async getSession(): Promise<Session | null> {
    if (typeof window === "undefined") return null;
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    try {
      const session = JSON.parse(raw) as Session;
      if (!session?.user || new Date(session.expiresAt).getTime() < Date.now()) {
        window.localStorage.removeItem(STORAGE_KEY);
        return null;
      }
      return session;
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
      return null;
    }
  }

  async getLoginUrl(next?: string, locale: Locale = defaultLocale): Promise<string> {
    const query = next ? `?next=${encodeURIComponent(next)}` : "";
    return `/${locale}/login${query}`;
  }

  async signIn(displayName = "演示用户", role: Role = "guest"): Promise<Session> {
    if (typeof window === "undefined") throw new Error("Mock sign-in requires a browser");
    const safeRole = ROLES.includes(role) ? role : "guest";
    const session: Session = {
      user: {
        id: `mock-${Date.now().toString(36)}`,
        displayName,
        role: safeRole,
      },
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    return session;
  }

  async signOut(): Promise<void> {
    if (typeof window !== "undefined") window.localStorage.removeItem(STORAGE_KEY);
  }
}
