import { hashPassword } from "../../src/modules/auth/password";
import { generateEmployeeCode } from "../../src/modules/employees/employee-code";
import { prisma } from "../../src/lib/prisma";
import { DEFAULT_COMPANY_IDENTITY } from "../../src/modules/settings/company-defaults";
import { addDays, addMonths, todayInZone } from "../../src/utils/dates";
import { DEMO_DEPARTMENTS, DEMO_DESIGNATIONS, DEMO_EMAIL_DOMAIN, DEMO_PEOPLE } from "./demo-data";
import { roleIdsByKey } from "./rbac";

const TIMEZONE = "Asia/Kolkata";

async function seedCompany() {
  await prisma.companySettings.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      ...DEFAULT_COMPANY_IDENTITY,
      timezone: TIMEZONE,
    },
  });
}

async function seedOrg() {
  const deptIds = new Map<string, string>();
  for (const d of DEMO_DEPARTMENTS) {
    const parentId = "parent" in d ? deptIds.get(d.parent) : undefined;
    const row = await prisma.department.upsert({
      where: { code: d.code },
      update: {},
      create: { code: d.code, name: d.name, parentId },
    });
    deptIds.set(d.code, row.id);
  }
  const designationIds = new Map<string, string>();
  for (const d of DEMO_DESIGNATIONS) {
    const departmentId = deptIds.get(d.dept) as string;
    const row = await prisma.designation.upsert({
      where: { title_departmentId: { title: d.title, departmentId } },
      update: {},
      create: { title: d.title, departmentId, employmentCategory: d.category, defaultProbationMonths: 6 },
    });
    designationIds.set(d.title, row.id);
  }
  return { deptIds, designationIds };
}

/** Development-only demo organisation. Safe to re-run: existing people are skipped. */
export async function seedDemo(password: string) {
  await seedCompany();
  const { deptIds, designationIds } = await seedOrg();
  const roleIds = await roleIdsByKey();
  const passwordHash = await hashPassword(password);
  const today = todayInZone(TIMEZONE);
  const employeeIds = new Map<string, string>();

  for (const p of DEMO_PEOPLE) {
    const companyEmail = `${p.login ?? `${p.firstName}.${p.lastName}`.toLowerCase()}@${DEMO_EMAIL_DOMAIN}`;
    const existing = await prisma.employee.findUnique({ where: { companyEmail } });
    if (existing) {
      employeeIds.set(p.key, existing.id);
      continue;
    }
    const joiningDate = addMonths(today, -p.joinedMonthsAgo);
    const birthday = addDays(today, p.birthdayInDays);
    const separated = p.status === "SEPARATED";

    const employee = await prisma.$transaction(async (tx) => {
      const user = p.login
        ? await tx.user.create({
            data: {
              email: companyEmail,
              passwordHash,
              roles: { create: p.roles.map((r) => ({ roleId: roleIds.get(r) as string })) },
            },
          })
        : null;
      return tx.employee.create({
        data: {
          employeeCode: await generateEmployeeCode(tx, deptIds.get(p.dept)),
          userId: user?.id,
          firstName: p.firstName,
          lastName: p.lastName,
          gender: p.gender,
          dateOfBirth: new Date(Date.UTC(p.birthYear, birthday.getUTCMonth(), birthday.getUTCDate())),
          companyEmail,
          departmentId: deptIds.get(p.dept),
          designationId: designationIds.get(p.designation),
          reportingManagerId: p.manager ? employeeIds.get(p.manager) : undefined,
          employmentType: p.type ?? "FULL_TIME",
          status: p.status,
          joiningDate,
          probationStartDate: joiningDate,
          probationEndDate: addMonths(joiningDate, 6),
          workArrangement: p.arrangement ?? "OFFICE",
          workLocation: "Tiruchirappalli",
          workState: "TN",
          noticePeriodDays: 30,
          lastWorkingDate: separated ? addMonths(today, -1) : undefined,
        },
      });
    });
    employeeIds.set(p.key, employee.id);
  }

  const hrDept = deptIds.get("HR");
  const hrHead = employeeIds.get("hr");
  if (hrDept && hrHead) {
    await prisma.department.update({ where: { id: hrDept }, data: { headEmployeeId: hrHead } });
  }
  const devDept = deptIds.get("DEV");
  const devHead = employeeIds.get("manager");
  if (devDept && devHead) {
    await prisma.department.update({ where: { id: devDept }, data: { headEmployeeId: devHead } });
  }
}
