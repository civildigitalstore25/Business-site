import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { RoleKey } from "@shared/constants/permissions";
import { prisma } from "../src/lib/prisma";
import { API, createTestUser, resetDatabase, signIn } from "./helpers";

const users: Array<[RoleKey, string]> = [
  ["SUPER_ADMIN", "super@example.test"],
  ["HR_ADMIN", "hr@example.test"],
  ["PAYROLL_ADMIN", "payroll@example.test"],
  ["MANAGER", "manager@example.test"],
  ["EMPLOYEE", "employee@example.test"],
];

beforeAll(async () => {
  await resetDatabase();
  for (const [role, email] of users) await createTestUser({ email, roles: [role], withEmployee: true });
});
afterAll(() => prisma.$disconnect());

describe("dashboard access is enforced by the API", () => {
  it.each([
    ["super@example.test", 200],
    ["hr@example.test", 200],
    ["payroll@example.test", 200],
    ["manager@example.test", 403],
    ["employee@example.test", 403],
  ])("%s → %i", async (email, status) => {
    const { agent } = await signIn(email);
    expect((await agent.get(`${API}/dashboard/overview`)).status).toBe(status);
  });

  it("applies a revoked role immediately, without waiting for the token to expire", async () => {
    const { agent } = await signIn("hr@example.test");
    expect((await agent.get(`${API}/dashboard/overview`)).status).toBe(200);
    const user = await prisma.user.findUniqueOrThrow({ where: { email: "hr@example.test" } });
    await prisma.userRole.deleteMany({ where: { userId: user.id } });
    expect((await agent.get(`${API}/dashboard/overview`)).status).toBe(403);
  });

  it("deactivating a user invalidates their existing session", async () => {
    const { agent } = await signIn("payroll@example.test");
    await prisma.user.update({ where: { email: "payroll@example.test" }, data: { isActive: false } });
    expect((await agent.get(`${API}/auth/me`)).status).toBe(401);
  });

  it("super admin holds every permission", async () => {
    const { response } = await signIn("super@example.test");
    const count = await prisma.permission.count();
    expect(response.body.data.permissions).toHaveLength(count);
  });
});
