import type { DocumentListQuery } from "@shared/schemas/documents";
import type { DocumentListItem, SalaryRates } from "@shared/types/api";
import { prisma } from "../../lib/prisma";
import { toIsoDate } from "../../utils/dates";
import { findActiveEmployee, money, sum } from "./documents.shared";

const LIST_LIMIT = 200;
const employeeSelect = { select: { firstName: true, lastName: true, employeeCode: true } } as const;
const liveEmployee = { employee: { deletedAt: null } } as const;

interface Visibility {
  offerLetters: boolean;
  payslips: boolean;
}

/** Offer letters and payslips the caller may see, newest first. */
export async function listDocuments(q: DocumentListQuery, can: Visibility): Promise<DocumentListItem[]> {
  const where = { ...liveEmployee, ...(q.employeeId ? { employeeId: q.employeeId } : {}) };
  const wantLetters = can.offerLetters && q.kind !== "PAYSLIP";
  const wantPayslips = can.payslips && q.kind !== "OFFER_LETTER";

  const [letters, payslips] = await Promise.all([
    wantLetters
      ? prisma.offerLetter.findMany({ where, include: { employee: employeeSelect }, orderBy: { createdAt: "desc" }, take: LIST_LIMIT })
      : [],
    wantPayslips
      ? prisma.payslip.findMany({ where, include: { employee: employeeSelect }, orderBy: { createdAt: "desc" }, take: LIST_LIMIT })
      : [],
  ]);

  const rows: DocumentListItem[] = [
    ...letters.map((l) => ({
      id: l.id,
      kind: "OFFER_LETTER" as const,
      employeeId: l.employeeId,
      employeeName: `${l.employee.firstName} ${l.employee.lastName}`,
      employeeCode: l.employee.employeeCode,
      subject: l.designation,
      amount: sum([money(l.basic), money(l.hra), money(l.fixedAllowance)]),
      date: toIsoDate(l.issueDate),
      createdAt: l.createdAt.toISOString(),
    })),
    ...payslips.map((p) => ({
      id: p.id,
      kind: "PAYSLIP" as const,
      employeeId: p.employeeId,
      employeeName: `${p.employee.firstName} ${p.employee.lastName}`,
      employeeCode: p.employee.employeeCode,
      subject: `${p.periodYear}-${String(p.periodMonth).padStart(2, "0")}`,
      amount: money(
        sum([money(p.basic), money(p.hra), money(p.fixedAllowance)]) -
          sum([money(p.professionalTax), money(p.otherDeductions)]),
      ),
      date: toIsoDate(p.payDate),
      createdAt: p.createdAt.toISOString(),
    })),
  ];
  return rows.sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, LIST_LIMIT);
}

/** Monthly rates from the employee's latest offer letter, used to pre-fill a payslip. */
export async function getSalaryRates(employeeId: string): Promise<SalaryRates | null> {
  await findActiveEmployee(employeeId);
  const latest = await prisma.offerLetter.findFirst({ where: { employeeId }, orderBy: { createdAt: "desc" } });
  if (!latest) return null;
  return {
    designation: latest.designation,
    basic: money(latest.basic),
    hra: money(latest.hra),
    fixedAllowance: money(latest.fixedAllowance),
  };
}
