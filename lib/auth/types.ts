import type { Locale } from "@/lib/i18n/config";

export type Role = "guest" | "student" | "teacher" | "admin";

export interface SessionUser {
  id: string;
  ssoSubject?: string;
  displayName: string;
  email?: string;
  department?: string;
  role: Role;
}

export interface Session {
  user: SessionUser;
  expiresAt: string;
}

/** 认证抽象层：页面只依赖此接口，具体协议在 provider 中实现。 */
export interface AuthProvider {
  readonly name: string;
  getSession(): Promise<Session | null>;
  getLoginUrl(next?: string, locale?: Locale): Promise<string>;
  signIn(displayName?: string, role?: Role): Promise<Session>;
  signOut(): Promise<void>;
}
