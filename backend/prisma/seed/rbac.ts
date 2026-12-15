import {
  ALL_PERMISSIONS,
  DEFAULT_ROLE_PERMISSIONS,
  PERMISSION_DESCRIPTIONS,
  ROLE_KEYS,
  ROLE_LABELS,
  type RoleKey,
} from "@shared/constants/permissions";
import { prisma } from "../../src/lib/prisma";

/**
 * Idempotent and production-safe. Creates missing permissions and system roles.
 * Default grants are applied only when a role is first created, so later changes
 * made by a Super Admin are not overwritten — except SUPER_ADMIN, which always
 * holds every permission.
 */
export async function seedRbac() {
  for (const key of ALL_PERMISSIONS) {
    await prisma.permission.upsert({
      where: { key },
      update: { description: PERMISSION_DESCRIPTIONS[key] },
      create: { key, description: PERMISSION_DESCRIPTIONS[key] },
    });
  }
  const permissions = await prisma.permission.findMany();
  const permissionId = new Map(permissions.map((p) => [p.key, p.id]));

  for (const key of Object.values(ROLE_KEYS) as RoleKey[]) {
    const existing = await prisma.role.findUnique({ where: { key } });
    const role =
      existing ??
      (await prisma.role.create({ data: { key, name: ROLE_LABELS[key], isSystem: true } }));
    const isNew = !existing;
    if (!isNew && key !== ROLE_KEYS.superAdmin) continue;

    const grants = DEFAULT_ROLE_PERMISSIONS[key].map((p) => ({
      roleId: role.id,
      permissionId: permissionId.get(p) as string,
    }));
    await prisma.rolePermission.createMany({ data: grants, skipDuplicates: true });
  }
}

export async function roleIdsByKey(): Promise<Map<string, string>> {
  const roles = await prisma.role.findMany();
  return new Map(roles.map((r) => [r.key, r.id]));
}
