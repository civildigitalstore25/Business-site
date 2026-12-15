import type { Db } from "../../lib/prisma";
import { nextSequenceValue, SEQUENCE_KEYS } from "../../utils/sequence";
import { getCompanySettings } from "../settings/settings.service";

/** Used when an employee has no department. */
export const GENERAL_DEPARTMENT_CODE = "GEN";

/** "eng " → "ENG". Keeps codes to letters and digits so they read cleanly in IDs. */
export function normaliseDeptCode(code: string | null | undefined): string {
  const clean = (code ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  return clean || GENERAL_DEPARTMENT_CODE;
}

export function formatEmployeeCode(prefix: string, deptCode: string, n: number, padding: number): string {
  return `${prefix}-${deptCode}-${String(n).padStart(padding, "0")}`;
}

/**
 * Generates the next employee code for a department, e.g. TM-ENG-001, TM-FIN-001.
 * Each department code has its own counter. The ID is fixed at creation and does
 * not change if the employee later moves department.
 */
export async function generateEmployeeCode(db: Db, departmentId?: string | null): Promise<string> {
  const settings = await getCompanySettings(db);
  const dept = departmentId
    ? await db.department.findUnique({ where: { id: departmentId }, select: { code: true } })
    : null;
  const deptCode = normaliseDeptCode(dept?.code);
  const next = await nextSequenceValue(db, SEQUENCE_KEYS.employeeCode(deptCode));
  return formatEmployeeCode(settings.employeeCodePrefix, deptCode, next, settings.employeeCodePadding);
}
