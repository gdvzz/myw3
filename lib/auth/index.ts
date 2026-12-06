import { HttpAuthProvider } from "./http-provider";
import { MockAuthProvider } from "./mock-provider";
import type { AuthProvider } from "./types";

let cached: AuthProvider | null = null;

export function authMode(): "mock" | "school" {
  return process.env.NEXT_PUBLIC_AUTH_MODE === "school" ? "school" : "mock";
}

export function getAuthProvider(): AuthProvider {
  if (!cached) cached = authMode() === "school" ? new HttpAuthProvider() : new MockAuthProvider();
  return cached;
}

/** 登录/退出后通知页头等组件刷新会话状态。 */
export function notifyAuthChange(): void {
  if (typeof window !== "undefined") window.dispatchEvent(new Event("myw3:auth-change"));
}

export type { AuthProvider, Role, Session, SessionUser } from "./types";
