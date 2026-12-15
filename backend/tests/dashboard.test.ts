import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "../src/lib/prisma";
import { monthlyCounts, upcomingEvents } from "../src/modules/dashboard/dashboard.queries";
import { fromIsoDate } from "../src/utils/dates";
import { API, createTestUser, resetDatabase, signIn } from "./helpers";

const person = (id: string, iso: string) => ({
  id, employeeCode: id, firstName: id, lastName: "X", department: null, date: fromIsoDate(iso),
});

describe("upcomingEvents", () => {
  const today = fromIsoDate("2026-12-20");

  it("wraps across the year end and sorts by date", () => {
    const events = upcomingEvents(
      [person("jan", "1990-01-05"), person("dec", "1992-12-25"), person("far", "1990-06-01")],
      (p) => p.date, today, 30, false,
    );
    expect(events.map((e) => [e.employeeId, e.date])).toEqual([["dec", "2026-12-25"], ["jan", "2027-01-05"]]);
  });

  it("celebrates 29 February on 28 February in non-leap years", () => {
    const events = upcomingEvents([person("leap", "1996-02-29")], (p) => p.date, fromIsoDate("2027-02-20"), 30, false);
    expect(events[0]?.date).toBe("2027-02-28");
  });

  it("skips anniversaries for people who joined this year", () => {
    const events = upcomingEvents(
      [person("new", "2026-12-21"), person("old", "2024-12-22")], (p) => p.date, today, 30, true,
    );
    expect(events.map((e) => [e.employeeId, e.years])).toEqual([["old", 2]]);
  });
});

describe("monthlyCounts", () => {
  it("includes empty months", () => {
    const rows = monthlyCounts([fromIsoDate("2026-03-10"), fromIsoDate("2026-03-28")], fromIsoDate("2026-02-01"), 3);
    expect(rows).toEqual([{ month: "2026-02", count: 0 }, { month: "2026-03", count: 2 }, { month: "2026-04", count: 0 }]);
  });
});

describe("GET /dashboard/overview", () => {
  beforeAll(async () => {
    await resetDatabase();
    await createTestUser({ email: "hr@example.test", roles: ["HR_ADMIN"], withEmployee: true });
    const dept = await prisma.department.create({ data: { name: "Engineering", code: "ENG" } });
    await prisma.employee.createMany({
      data: [
        { employeeCode: "X1", firstName: "A", lastName: "A", joiningDate: fromIsoDate("2024-01-01"), status: "ACTIVE", departmentId: dept.id },
        { employeeCode: "X2", firstName: "B", lastName: "B", joiningDate: fromIsoDate("2024-01-01"), status: "SEPARATED", departmentId: dept.id },
        { employeeCode: "X3", firstName: "C", lastName: "C", joiningDate: fromIsoDate("2024-01-01"), status: "ACTIVE", departmentId: dept.id, deletedAt: new Date() },
      ],
    });
  });
  afterAll(() => prisma.$disconnect());

  it("counts real records and excludes soft-deleted employees", async () => {
    const { agent } = await signIn("hr@example.test");
    const res = await agent.get(`${API}/dashboard/overview`);
    expect(res.status).toBe(200);
    // hr user (PROBATION) + X1 (ACTIVE) are current; X2 separated; X3 deleted.
    expect(res.body.data.headcount).toMatchObject({ total: 3, active: 2, inactive: 1 });
    expect(res.body.data.byDepartment).toContainEqual({ name: "Engineering", count: 1 });
  });

  it("filters by department and validates the filter", async () => {
    const { agent } = await signIn("hr@example.test");
    const dept = await prisma.department.findUniqueOrThrow({ where: { code: "ENG" } });
    const res = await agent.get(`${API}/dashboard/overview`).query({ departmentId: dept.id });
    expect(res.body.data.headcount.total).toBe(2);
    expect((await agent.get(`${API}/dashboard/overview`).query({ departmentId: "x" })).status).toBe(422);
  });
});
