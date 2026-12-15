/**
 * Creates (or re-enables) a Super Admin account.
 *   npm run admin:create -- admin@yourcompany.com
 * Email falls back to ADMIN_EMAIL. If ADMIN_INITIAL_PASSWORD is set in the git-ignored .env
 * it is used as-is; otherwise a random one-time password is printed once and must be
 * changed at first sign-in. No password is stored in source control.
 */
import { randomBytes } from "node:crypto";
import { newPasswordSchema } from "@shared/schemas/auth";
import { ROLE_KEYS } from "@shared/constants/permissions";
import { prisma } from "../src/lib/prisma";
import { hashPassword } from "../src/modules/auth/password";
import { recordAudit } from "../src/modules/audit/audit.service";
import { seedRbac } from "../prisma/seed/rbac";

/** Optional HRMS_ADMIN_INITIAL_PASSWORD (or legacy ADMIN_INITIAL_PASSWORD) from .env; validated against the policy. */
function configuredPassword(): string | null {
  const value = (process.env.HRMS_ADMIN_INITIAL_PASSWORD ?? process.env.ADMIN_INITIAL_PASSWORD)?.trim();
  if (!value) return null;
  const check = newPasswordSchema.safeParse(value);
  if (!check.success) {
    throw new Error(`HRMS_ADMIN_INITIAL_PASSWORD is invalid: ${check.error.issues[0]?.message}`);
  }
  return value;
}

async function main() {
  const email = (process.argv[2] ?? process.env.HRMS_ADMIN_EMAIL ?? process.env.ADMIN_EMAIL)?.trim().toLowerCase();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Usage: npm run admin:create -- <email>  (or set HRMS_ADMIN_EMAIL in .env)");
  }
  await seedRbac();
  const role = await prisma.role.findUniqueOrThrow({ where: { key: ROLE_KEYS.superAdmin } });
  const fixedPassword = configuredPassword();
  const password = fixedPassword ?? `${randomBytes(15).toString("base64url")}#9a`;
  const mustChangePassword = fixedPassword === null;
  const passwordHash = await hashPassword(password);

  const user = await prisma.user.upsert({
    where: { email },
    update: { passwordHash, isActive: true, deletedAt: null, mustChangePassword, lockedUntil: null },
    create: { email, passwordHash, mustChangePassword },
  });
  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: user.id, roleId: role.id } },
    update: {},
    create: { userId: user.id, roleId: role.id },
  });
  await prisma.refreshToken.updateMany({ where: { userId: user.id, revokedAt: null }, data: { revokedAt: new Date() } });
  await recordAudit(
    { actorUserId: null, ipAddress: null, userAgent: "cli:create-admin" },
    { action: "user.super_admin_provisioned", entityType: "user", entityId: user.id },
  );

  console.log(`\nSuper Admin ready: ${email}`);
  if (fixedPassword) {
    console.log("Password: ADMIN_INITIAL_PASSWORD from .env\n");
  } else {
    console.log(`One-time password: ${password}`);
    console.log("Share it securely. It must be changed at first sign-in.\n");
  }
}

main()
  .catch((err) => {
    console.error(err instanceof Error ? err.message : err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
