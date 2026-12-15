import request from "supertest";
import type { RoleKey } from "@shared/constants/permissions";
import { createApp } from "../src/app";
import { prisma } from "../src/lib/prisma";
import { hashPassword } from "../src/modules/auth/password";
import { generateEmployeeCode } from "../src/modules/employees/employee-code";
import { seedRbac } from "../prisma/seed/rbac";

export const app = createApp();
export const TEST_PASSWORD = "Test-Password-123";
export const API = "/api/v1";

let passwordHash: string | undefined;

/** Empties every table (except migrations) and re-creates roles/permissions. */
export async function resetDatabase() {
  const tables = await prisma.$queryRaw<Array<{ tablename: string }>>`
    SELECT tablename FROM pg_tables
    WHERE schemaname = 'public' AND tablename <> '_prisma_migrations'`;
  const list = tables.map((t) => `"public"."${t.tablename}"`).join(", ");
  if (list) await prisma.$executeRawUnsafe(`TRUNCATE ${list} RESTART IDENTITY CASCADE`);
  await seedRbac();
}

export interface TestUserOptions {
  email: string;
  roles: RoleKey[];
  withEmployee?: boolean;
  isActive?: boolean;
  mustChangePassword?: boolean;
}

export async function createTestUser(opts: TestUserOptions) {
  const hash = (passwordHash ??= await hashPassword(TEST_PASSWORD));
  const roles = await prisma.role.findMany({ where: { key: { in: opts.roles } } });
  return prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        email: opts.email,
        passwordHash: hash,
        isActive: opts.isActive ?? true,
        mustChangePassword: opts.mustChangePassword ?? false,
        roles: { create: roles.map((r) => ({ roleId: r.id })) },
      },
    });
    const employee = opts.withEmployee
      ? await tx.employee.create({
          data: {
            employeeCode: await generateEmployeeCode(tx),
            userId: user.id,
            firstName: opts.email.split("@")[0] ?? "Test",
            lastName: "User",
            joiningDate: new Date("2025-01-15T00:00:00Z"),
          },
        })
      : null;
    return { user, employee };
  });
}

/** Signs in with a cookie-keeping agent and returns it with the CSRF token. */
export async function signIn(email: string, password = TEST_PASSWORD) {
  const agent = request.agent(app);
  const res = await agent.post(`${API}/auth/login`).send({ email, password });
  if (res.status !== 200) throw new Error(`login failed for ${email}: ${res.status} ${JSON.stringify(res.body)}`);
  return { agent, csrf: readCookie(res, "hrms_csrf") ?? "", response: res };
}

export function readCookie(res: request.Response, name: string): string | undefined {
  const raw = res.headers["set-cookie"] as unknown as string[] | undefined;
  const hit = raw?.find((c) => c.startsWith(`${name}=`));
  return hit?.split(";")[0]?.slice(name.length + 1);
}

/** Calls /auth/refresh with only the given refresh token (plus a valid CSRF pair). */
export function refreshWith(token: string) {
  const csrf = "test-csrf-token";
  return request(app)
    .post(`${API}/auth/refresh`)
    .set("Cookie", `hrms_rt=${token}; hrms_csrf=${csrf}`)
    .set("x-csrf-token", csrf);
}
