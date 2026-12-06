import type { Role, Session } from "./types";

const rank: Record<Role, number> = { guest: 0, student: 1, teacher: 2, admin: 3 };

export function hasRole(session: Session | null, roles: Role[]): boolean {
  if (!session) return false;
  return roles.some((role) => rank[session.user.role] >= rank[role]);
}

/** 路由级与内容级权限判断的统一入口。 */
export function canAccess(session: Session | null, roles: Role[]): boolean {
  return hasRole(session, roles);
}
