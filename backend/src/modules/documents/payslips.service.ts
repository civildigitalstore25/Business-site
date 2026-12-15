import type { PayslipInput } from "@shared/schemas/documents";
import type { DocumentCreated, PayslipDocument, PayslipLine } from "@shared/types/api";
import type { Payslip } from "../../generated/prisma/client";
import { prisma } from "../../lib/prisma";
import { fromIsoDate, toIsoDate } from "../../utils/dates";
import { HttpError } from "../../utils/http-error";
import { AUDIT_ACTIONS, AUDIT_ENTITIES } from "../audit/audit.actions";
import { recordAudit, type AuditMeta } from "../audit/audit.service";
import { getCompanySettings } from "../settings/settings.service";
import { findActiveEmployee, money, sum, toDocumentEmployee, toLetterhead } from "./documents.shared";

const EARNINGS = [
  { key: "basic", label: "Basic" },
  { key: "hra", label: "House Rent Allowance" },
  { key: "fixedAllowance", label: "Fixed Allowance" },
] as const;
const DEDUCTIONS = [
  { key: "professionalTax", label: "Professional Tax" },
  { key: "otherDeductions", label: "Other Deductions" },
] as const;

type Amounts = Pick<Payslip, (typeof EARNINGS)[number]["key"] | (typeof DEDUCTIONS)[number]["key"]>;

const daysIn = (year: number, month: number) => new Date(Date.UTC(year, month, 0)).getUTCDate();
const periodIndex = (year: number, month: number) => year * 12 + month;

export async function generatePayslip(input: PayslipInput, meta: AuditMeta): Promise<DocumentCreated> {
  const employee = await findActiveEmployee(input.employeeId);
  const [year, month] = input.month.split("-").map(Number) as [number, number];
  const daysInMonth = daysIn(year, month);
  if (input.lopDays > daysInMonth) {
    throw HttpError.validation([{ path: "lopDays", message: `This month has only ${daysInMonth} days` }]);
  }
  const paidDays = daysInMonth - input.lopDays;
  const prorate = (rate: number) => money((rate * paidDays) / daysInMonth);
  const latestOffer = await prisma.offerLetter.findFirst({
    where: { employeeId: employee.id },
    orderBy: { createdAt: "desc" },
    select: { designation: true },
  });

  const data = {
    payDate: fromIsoDate(input.payDate),
    designation: latestOffer?.designation ?? employee.designation?.title ?? "",
    daysInMonth,
    paidDays,
    lopDays: input.lopDays,
    basic: prorate(input.basic),
    hra: prorate(input.hra),
    fixedAllowance: prorate(input.fixedAllowance),
    professionalTax: money(input.professionalTax),
    otherDeductions: money(input.otherDeductions),
    createdById: meta.actorUserId,
  };
  const key = { employeeId: employee.id, periodYear: year, periodMonth: month };

  return prisma.$transaction(async (tx) => {
    const existing = await tx.payslip.findUnique({ where: { employeeId_periodYear_periodMonth: key } });
    const payslip = await tx.payslip.upsert({
      where: { employeeId_periodYear_periodMonth: key },
      create: { ...key, ...data },
      update: data,
    });
    await recordAudit(
      meta,
      {
        action: AUDIT_ACTIONS.payslipGenerated,
        entityType: AUDIT_ENTITIES.payslip,
        entityId: payslip.id,
        before: existing ?? undefined,
        after: payslip,
      },
      tx,
    );
    return { id: payslip.id, replaced: existing !== null };
  });
}

/** Payslips of the same financial year up to and including this one. */
async function yearToDate(p: Payslip, fyStartMonth: number) {
  const fyStartYear = p.periodMonth >= fyStartMonth ? p.periodYear : p.periodYear - 1;
  const from = periodIndex(fyStartYear, fyStartMonth);
  const to = periodIndex(p.periodYear, p.periodMonth);
  const rows = await prisma.payslip.findMany({
    where: { employeeId: p.employeeId, periodYear: { in: [fyStartYear, fyStartYear + 1] } },
  });
  return rows.filter((r) => {
    const i = periodIndex(r.periodYear, r.periodMonth);
    return i >= from && i <= to;
  });
}

function lines(defs: ReadonlyArray<{ key: keyof Amounts; label: string }>, p: Payslip, ytdRows: Amounts[]) {
  return defs.map<PayslipLine>(({ key, label }) => ({
    label,
    amount: money(p[key]),
    ytd: sum(ytdRows.map((r) => money(r[key]))),
  }));
}

export async function getPayslip(id: string): Promise<PayslipDocument> {
  const [p, settings] = await Promise.all([
    prisma.payslip.findUnique({ where: { id }, include: { employee: true } }),
    getCompanySettings(),
  ]);
  if (!p || p.employee.deletedAt) throw HttpError.notFound("Payslip not found.");

  const ytdRows = await yearToDate(p, settings.financialYearStartMonth);
  const earnings = lines(EARNINGS, p, ytdRows);
  // Deduction lines that are zero all year add noise; Professional Tax is always shown.
  const deductions = lines(DEDUCTIONS, p, ytdRows).filter((l, i) => i === 0 || l.amount > 0 || l.ytd > 0);
  const grossEarnings = sum(earnings.map((l) => l.amount));
  const totalDeductions = sum(deductions.map((l) => l.amount));
  return {
    id: p.id,
    month: `${p.periodYear}-${String(p.periodMonth).padStart(2, "0")}`,
    payDate: toIsoDate(p.payDate),
    designation: p.designation,
    daysInMonth: p.daysInMonth,
    paidDays: Number(p.paidDays),
    lopDays: Number(p.lopDays),
    earnings,
    deductions,
    grossEarnings,
    grossYtd: sum(earnings.map((l) => l.ytd)),
    totalDeductions,
    netPay: money(grossEarnings - totalDeductions),
    employee: toDocumentEmployee(p.employee),
    company: toLetterhead(settings),
  };
}

export async function deletePayslip(id: string, meta: AuditMeta) {
  const payslip = await prisma.payslip.findUnique({ where: { id } });
  if (!payslip) throw HttpError.notFound("Payslip not found.");
  await prisma.$transaction(async (tx) => {
    await tx.payslip.delete({ where: { id } });
    await recordAudit(
      meta,
      { action: AUDIT_ACTIONS.payslipDeleted, entityType: AUDIT_ENTITIES.payslip, entityId: id, before: payslip },
      tx,
    );
  });
}
