import type { PermissionKey, RoleKey } from "@shared/constants/permissions";
import type { SessionUser } from "@shared/types/api";
import { prisma, type Db } from "../../lib/prisma";
import type { AuthContext } from "../../types/express";
import { toIsoDate } from "../../utils/dates";

const sessionInclude = {
  roles: { include: { role: { include: { permissions: { include: { permission: true } } } } } },
  employee: { include: { department: true, designation: true } },
} as const;

async function findActiveUser(userId: string, db: Db = prisma) {
  const user = await db.user.findUnique({ where: { id: userId }, include: sessionInclude });
  if (!user || !user.isActive || user.deletedAt) return null;
  return user;
}

type LoadedUser = NonNullable<Awaited<ReturnType<typeof findActiveUser>>>;

function collect(user: LoadedUser) {
  const roles = user.roles.map((r) => r.role.key as RoleKey);
  const permissions = new Set<PermissionKey>();
  for (const ur of user.roles) {
    for (const rp of ur.role.permissions) permissions.add(rp.permission.key as PermissionKey);
  }
  return { roles, permissions };
}

export interface LoadedSession {
  context: AuthContext;
  passwordChangedAt: Date | null;
}

/** Loads the current authorisation state of a user, or null if they may not sign in. */
export async function loadSession(userId: string): Promise<LoadedSession | null> {
  const user = await findActiveUser(userId);
  if (!user) return null;
  const { roles, permissions } = collect(user);
  return {
    passwordChangedAt: user.passwordChangedAt,
    context: {
      userId: user.id,
      email: user.email,
      roles,
      permissions,
      employeeId: user.employee && !user.employee.deletedAt ? user.employee.id : null,
      mustChangePassword: user.mustChangePassword,
    },
  };
}

export async function buildSessionUser(userId: string, db: Db = prisma): Promise<SessionUser | null> {
  const user = await findActiveUser(userId, db);
  if (!user) return null;
  const { roles, permissions } = collect(user);
  const e = user.employee && !user.employee.deletedAt ? user.employee : null;
  return {
    id: user.id,
    email: user.email,
    roles,
    permissions: [...permissions].sort(),
    mustChangePassword: user.mustChangePassword,
    employee: e
      ? {
          id: e.id,
          employeeCode: e.employeeCode,
          firstName: e.firstName,
          lastName: e.lastName,
          designation: e.designation?.title ?? null,
          department: e.department?.name ?? null,
          joiningDate: toIsoDate(e.joiningDate),
          photoUrl: null,
        }
      : null,
  };
}
