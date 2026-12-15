/**
 * One-time renumbering of existing employees to <prefix>-<DEPT>-<NNN> (e.g. TM-ENG-001).
 *   npm run employees:recode
 * Numbers each department in joining order (oldest = 001) and resets the per-department
 * counters so new employees continue from there. Also renames the old demo department
 * codes (DEV → ENG, MKT → DG).
 *
 * Employee IDs appear on letters and payslips: once real documents exist, do not run this
 * again. It refuses to run with NODE_ENV=production unless --force is given.
 */
import { prisma } from "../src/lib/prisma";
import { recordAudit } from "../src/modules/audit/audit.service";
import { formatEmployeeCode, normaliseDeptCode } from "../src/modules/employees/employee-code";
import { getCompanySettings } from "../src/modules/settings/settings.service";
import { SEQUENCE_KEYS } from "../src/utils/sequence";

const DEPARTMENT_RENAMES = [
  { from: "DEV", to: "ENG" },
  { from: "MKT", to: "DG", name: { from: "Marketing", to: "Digital Marketing" } },
];

async function main() {
  if (process.env.NODE_ENV === "production" && !process.argv.includes("--force")) {
    throw new Error("Refusing to renumber employees in production without --force.");
  }

  const changes = await prisma.$transaction(async (tx) => {
    for (const r of DEPARTMENT_RENAMES) {
      if (await tx.department.count({ where: { code: r.to } })) continue;
      await tx.department.updateMany({ where: { code: r.from }, data: { code: r.to } });
      if (r.name) await tx.department.updateMany({ where: { code: r.to, name: r.name.from }, data: { name: r.name.to } });
    }

    const settings = await getCompanySettings(tx);
    const employees = await tx.employee.findMany({
      include: { department: { select: { code: true } } },
      orderBy: [{ joiningDate: "asc" }, { createdAt: "asc" }],
    });

    // Two passes so a new code never collides with an old one still in the table.
    for (const e of employees) {
      await tx.employee.update({ where: { id: e.id }, data: { employeeCode: `TMP-${e.id}` } });
    }
    const counters = new Map<string, number>();
    const changed: Array<{ id: string; from: string; to: string }> = [];
    for (const e of employees) {
      const dept = normaliseDeptCode(e.department?.code);
      const n = (counters.get(dept) ?? 0) + 1;
      counters.set(dept, n);
      const code = formatEmployeeCode(settings.employeeCodePrefix, dept, n, settings.employeeCodePadding);
      await tx.employee.update({ where: { id: e.id }, data: { employeeCode: code } });
      changed.push({ id: e.id, from: e.employeeCode, to: code });
    }

    await tx.sequence.deleteMany({ where: { key: { startsWith: SEQUENCE_KEYS.employeeCode("") } } });
    for (const [dept, value] of counters) {
      await tx.sequence.create({ data: { key: SEQUENCE_KEYS.employeeCode(dept), value } });
    }
    await recordAudit(
      { actorUserId: null, ipAddress: null, userAgent: "cli:recode-employees" },
      { action: "employee.codes_renumbered", entityType: "employee", after: changed },
      tx,
    );
    return changed;
  });

  for (const c of changes) console.log(`  ${c.from.padEnd(12)} → ${c.to}`);
  console.log(`\nRenumbered ${changes.length} employees.`);
}

main()
  .catch((err) => {
    console.error(err instanceof Error ? err.message : err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
