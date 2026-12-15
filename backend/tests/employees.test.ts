import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "../src/lib/prisma";
import { API, createTestUser, resetDatabase, signIn } from "./helpers";

const base = {
  firstName: "Asha",
  lastName: "Verma",
  employmentType: "FULL_TIME",
  status: "PROBATION",
  workArrangement: "OFFICE",
  joiningDate: "2026-01-05",
};

beforeAll(async () => {
  await resetDatabase();
  await createTestUser({ email: "super@example.test", roles: ["SUPER_ADMIN"], withEmployee: true });
  await createTestUser({ email: "payroll@example.test", roles: ["PAYROLL_ADMIN"], withEmployee: true });
  await createTestUser({ email: "employee@example.test", roles: ["EMPLOYEE"], withEmployee: true });
});
afterAll(() => prisma.$disconnect());

describe("employee management", () => {
  it("super admin can create, read, update and delete an employee", async () => {
    const { agent, csrf } = await signIn("super@example.test");

    const create = await agent.post(`${API}/employees`).set("x-csrf-token", csrf).send(base);
    expect(create.status).toBe(201);
    const id = create.body.data.employee.id as string;
    expect(create.body.data.login).toBeNull();

    const list = await agent.get(`${API}/employees`).query({ search: "asha" });
    expect(list.status).toBe(200);
    expect(list.body.data.map((e: { id: string }) => e.id)).toContain(id);
    expect(list.body.meta.total).toBeGreaterThanOrEqual(1);

    const patch = await agent.patch(`${API}/employees/${id}`).set("x-csrf-token", csrf).send({ status: "ACTIVE" });
    expect(patch.status).toBe(200);
    expect(patch.body.data.status).toBe("ACTIVE");

    const del = await agent.delete(`${API}/employees/${id}`).set("x-csrf-token", csrf);
    expect(del.status).toBe(204);
    expect((await agent.get(`${API}/employees/${id}`)).status).toBe(404);
    expect(await prisma.auditLog.count({ where: { entityId: id } })).toBe(3);
  });

  it("creates a login with a one-time password, and deleting disables it", async () => {
    const { agent, csrf } = await signIn("super@example.test");
    const res = await agent
      .post(`${API}/employees`)
      .set("x-csrf-token", csrf)
      .send({ ...base, firstName: "Ravi", companyEmail: "ravi@example.test", createLogin: true });
    expect(res.status).toBe(201);
    const { tempPassword } = res.body.data.login;
    const login = await signIn("ravi@example.test", tempPassword);
    expect(login.response.body.data.mustChangePassword).toBe(true);

    await agent.delete(`${API}/employees/${res.body.data.employee.id}`).set("x-csrf-token", csrf);
    const user = await prisma.user.findUniqueOrThrow({ where: { email: "ravi@example.test" } });
    expect(user.isActive).toBe(false);
  });

  it("rejects invalid input with field errors", async () => {
    const { agent, csrf } = await signIn("super@example.test");
    const res = await agent.post(`${API}/employees`).set("x-csrf-token", csrf).send({ ...base, firstName: "" });
    expect(res.status).toBe(422);
    expect(res.body.error.details[0].path).toBe("firstName");
  });

  it("blocks deleting your own record", async () => {
    const { agent, csrf } = await signIn("super@example.test");
    const self = await prisma.employee.findFirstOrThrow({ where: { user: { email: "super@example.test" } } });
    expect((await agent.delete(`${API}/employees/${self.id}`).set("x-csrf-token", csrf)).status).toBe(400);
  });

  it.each([
    ["payroll@example.test", "get", 200],
    ["payroll@example.test", "post", 403],
    ["employee@example.test", "get", 403],
    ["employee@example.test", "post", 403],
  ] as const)("%s %s → %i", async (email, method, status) => {
    const { agent, csrf } = await signIn(email);
    const res =
      method === "get"
        ? await agent.get(`${API}/employees`)
        : await agent.post(`${API}/employees`).set("x-csrf-token", csrf).send(base);
    expect(res.status).toBe(status);
  });
});

describe("employee codes", () => {
  it("numbers each department separately as TM-<DEPT>-NNN", async () => {
    const eng = await prisma.department.create({ data: { name: "Engineering", code: "ENG" } });
    const fin = await prisma.department.create({ data: { name: "Finance", code: "FIN" } });
    const { agent, csrf } = await signIn("super@example.test");
    const add = async (departmentId?: string) =>
      (await agent.post(`${API}/employees`).set("x-csrf-token", csrf).send({ ...base, departmentId })).body.data
        .employee.employeeCode as string;

    expect(await add(eng.id)).toBe("TM-ENG-001");
    expect(await add(fin.id)).toBe("TM-FIN-001");
    expect(await add(eng.id)).toBe("TM-ENG-002");
    expect(await add()).toMatch(/^TM-GEN-\d{3}$/);
  });

  it("keeps the ID when an employee moves department", async () => {
    const { agent, csrf } = await signIn("super@example.test");
    const eng = await prisma.department.findUniqueOrThrow({ where: { code: "ENG" } });
    const fin = await prisma.department.findUniqueOrThrow({ where: { code: "FIN" } });
    const created = await agent.post(`${API}/employees`).set("x-csrf-token", csrf).send({ ...base, departmentId: eng.id });
    const { id, employeeCode } = created.body.data.employee;
    const moved = await agent.patch(`${API}/employees/${id}`).set("x-csrf-token", csrf).send({ departmentId: fin.id });
    expect(moved.body.data.employeeCode).toBe(employeeCode);
  });
});
