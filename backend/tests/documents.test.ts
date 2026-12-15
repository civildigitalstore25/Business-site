import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "../src/lib/prisma";
import { API, createTestUser, resetDatabase, signIn } from "./helpers";

let employeeId: string;

const offer = () => ({
  employeeId,
  issueDate: "2025-11-01",
  designation: "Software Development Engineer 1 (SDE1)",
  department: "Software Development",
  joiningDate: "2025-11-01",
  employmentType: "FULL_TIME",
  workLocation: "Work from Home",
  workingDays: "5 days a week, flexible working hours",
  noticePeriodDays: 10,
  basic: 5000,
  hra: 2500,
  fixedAllowance: 2500,
  bondApplicable: false,
  duties: "Design, develop, test and maintain software.",
});

const payslip = (month: string, lopDays = 0) => ({
  employeeId,
  month,
  payDate: `${month}-28`,
  lopDays,
  basic: 5000,
  hra: 2500,
  fixedAllowance: 2500,
  professionalTax: 0,
  otherDeductions: 0,
});

beforeAll(async () => {
  await resetDatabase();
  const { employee } = await createTestUser({ email: "super@example.test", roles: ["SUPER_ADMIN"], withEmployee: true });
  employeeId = employee!.id;
  await createTestUser({ email: "hr@example.test", roles: ["HR_ADMIN"], withEmployee: true });
  await createTestUser({ email: "employee@example.test", roles: ["EMPLOYEE"], withEmployee: true });
});
afterAll(() => prisma.$disconnect());

describe("offer letters", () => {
  it("creates an offer letter and returns it with totals and the letterhead", async () => {
    const { agent, csrf } = await signIn("super@example.test");
    const res = await agent.post(`${API}/documents/offer-letters`).set("x-csrf-token", csrf).send(offer());
    expect(res.status).toBe(201);

    const doc = await agent.get(`${API}/documents/offer-letters/${res.body.data.id}`);
    expect(doc.status).toBe(200);
    expect(doc.body.data).toMatchObject({ monthlyTotal: 10000, annualTotal: 120000, noticePeriodDays: 10 });
    expect(doc.body.data.company.brandName).toBe("TOM SCOPE");
    expect(doc.body.data.employee.employeeCode).toMatch(/^TM-GEN-\d{3}$/);
  });

  it("returns the saved letter for the employee and updates it in place", async () => {
    const { agent, csrf } = await signIn("super@example.test");
    const latest = await agent.get(`${API}/documents/offer-letters/latest/${employeeId}`);
    expect(latest.status).toBe(200);
    const id = latest.body.data.id as string;
    expect(latest.body.data.basic).toBe(5000);

    const put = await agent
      .put(`${API}/documents/offer-letters/${id}`)
      .set("x-csrf-token", csrf)
      .send({ ...offer(), basic: 6000, bondApplicable: true, bondMonths: 12 });
    expect(put.status).toBe(200);
    expect(put.body.data).toEqual({ id });

    const after = await agent.get(`${API}/documents/offer-letters/latest/${employeeId}`);
    expect(after.body.data).toMatchObject({ id, basic: 6000, monthlyTotal: 11000, bondMonths: 12 });
    const audit = await prisma.auditLog.findFirst({ where: { action: "offer_letter.updated", entityId: id } });
    expect(audit?.before).toMatchObject({ basic: "5000" });

    // Restore the original terms for the payslip tests below.
    await agent.put(`${API}/documents/offer-letters/${id}`).set("x-csrf-token", csrf).send(offer());
  });

  it("returns null when the employee has no offer letter", async () => {
    const { agent } = await signIn("super@example.test");
    const hr = await prisma.employee.findFirstOrThrow({ where: { firstName: "hr" } });
    const res = await agent.get(`${API}/documents/offer-letters/latest/${hr.id}`);
    expect(res.status).toBe(200);
    expect(res.body.data).toBeNull();
  });

  it("requires the bond period when a bond applies", async () => {
    const { agent, csrf } = await signIn("super@example.test");
    const res = await agent
      .post(`${API}/documents/offer-letters`)
      .set("x-csrf-token", csrf)
      .send({ ...offer(), bondApplicable: true });
    expect(res.status).toBe(422);
    expect(res.body.error.details.map((d: { path: string }) => d.path)).toContain("bondMonths");
  });

  it("is refused to an employee without permission", async () => {
    const { agent, csrf } = await signIn("employee@example.test");
    const res = await agent.post(`${API}/documents/offer-letters`).set("x-csrf-token", csrf).send(offer());
    expect(res.status).toBe(403);
  });
});

describe("payslips", () => {
  it("pro-rates LOP days, replaces the same month and totals the financial year", async () => {
    const { agent, csrf } = await signIn("super@example.test");
    const oct = await agent.post(`${API}/documents/payslips`).set("x-csrf-token", csrf).send(payslip("2025-10"));
    expect(oct.status).toBe(201);

    const first = await agent.post(`${API}/documents/payslips`).set("x-csrf-token", csrf).send(payslip("2025-11", 3));
    expect(first.status).toBe(201);
    const again = await agent.post(`${API}/documents/payslips`).set("x-csrf-token", csrf).send(payslip("2025-11"));
    expect(again.status).toBe(200);
    expect(again.body.data).toEqual({ id: first.body.data.id, replaced: true });

    const doc = await agent.get(`${API}/documents/payslips/${first.body.data.id}`);
    expect(doc.body.data).toMatchObject({ month: "2025-11", paidDays: 30, lopDays: 0, netPay: 10000, grossYtd: 20000 });
    expect(doc.body.data.earnings[0]).toEqual({ label: "Basic", amount: 5000, ytd: 10000 });

    const lop = await agent.post(`${API}/documents/payslips`).set("x-csrf-token", csrf).send(payslip("2025-11", 3));
    expect(lop.status).toBe(200);
    const prorated = await agent.get(`${API}/documents/payslips/${first.body.data.id}`);
    expect(prorated.body.data).toMatchObject({ paidDays: 27, lopDays: 3, netPay: 9000 });
  });

  it("pre-fills rates from the latest offer letter", async () => {
    const { agent } = await signIn("super@example.test");
    const res = await agent.get(`${API}/documents/salary/${employeeId}`);
    expect(res.body.data).toMatchObject({ basic: 5000, hra: 2500, fixedAllowance: 2500 });
  });

  it("rejects more LOP days than the month has", async () => {
    const { agent, csrf } = await signIn("super@example.test");
    const res = await agent.post(`${API}/documents/payslips`).set("x-csrf-token", csrf).send(payslip("2026-02", 29));
    expect(res.status).toBe(422);
  });

  it("lists by permission: HR sees offer letters but not payslips", async () => {
    const { agent } = await signIn("hr@example.test");
    const res = await agent.get(`${API}/documents`);
    expect(res.status).toBe(200);
    const kinds = new Set(res.body.data.map((d: { kind: string }) => d.kind));
    expect(kinds).toEqual(new Set(["OFFER_LETTER"]));
    expect((await agent.get(`${API}/documents/salary/${employeeId}`)).status).toBe(403);
  });
});
