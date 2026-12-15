import type { HrmsNavItem, PermissionKey, SessionUser } from "@/types/hrms";

/** UI-only check used to hide navigation. The API enforces permissions independently. */
export function hasAnyPermission(user: SessionUser | null | undefined, anyOf?: readonly PermissionKey[]) {
  if (!anyOf || anyOf.length === 0) return true;
  if (!user) return false;
  return anyOf.some((p) => user.permissions.includes(p));
}

export function visibleNav(user: SessionUser | null | undefined, items: readonly HrmsNavItem[]) {
  return items.filter((item) => hasAnyPermission(user, item.anyOf));
}

/** True when the user can open at least one admin-console page. */
export function canUseAdminConsole(user: SessionUser | null | undefined, adminNav: readonly HrmsNavItem[]) {
  return visibleNav(user, adminNav).length > 0;
}

export function fullName(user: SessionUser): string {
  return user.employee ? `${user.employee.firstName} ${user.employee.lastName}` : user.email;
}

export function initials(user: SessionUser): string {
  const source = user.employee ? [user.employee.firstName, user.employee.lastName] : [user.email];
  return source.map((s) => s.charAt(0).toUpperCase()).join("").slice(0, 2);
}
