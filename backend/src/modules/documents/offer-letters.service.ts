import type { OfferLetterInput } from "@shared/schemas/documents";
import type { DocumentCreated, OfferLetterDocument } from "@shared/types/api";
import { prisma } from "../../lib/prisma";
import { fromIsoDate, toIsoDate } from "../../utils/dates";
import { HttpError } from "../../utils/http-error";
import { AUDIT_ACTIONS, AUDIT_ENTITIES } from "../audit/audit.actions";
import { recordAudit, type AuditMeta } from "../audit/audit.service";
import { getCompanySettings } from "../settings/settings.service";
import { findActiveEmployee, money, sum, toDocumentEmployee, toLetterhead } from "./documents.shared";

const MONTHS_PER_YEAR = 12;
const blankToNull = (v: string | undefined) => (v ? v : null);

function toColumns(input: OfferLetterInput) {
  return {
    issueDate: fromIsoDate(input.issueDate),
    designation: input.designation,
    department: blankToNull(input.department),
    joiningDate: fromIsoDate(input.joiningDate),
    endDate: input.endDate ? fromIsoDate(input.endDate) : null,
    employmentType: input.employmentType,
    workLocation: input.workLocation,
    workingDays: input.workingDays,
    noticePeriodDays: input.noticePeriodDays,
    basic: money(input.basic),
    hra: money(input.hra),
    fixedAllowance: money(input.fixedAllowance),
    bondApplicable: input.bondApplicable,
    bondMonths: input.bondApplicable ? (input.bondMonths ?? null) : null,
    bondAmount: input.bondApplicable && input.bondAmount !== undefined ? money(input.bondAmount) : null,
    duties: input.duties,
    notes: blankToNull(input.notes),
  };
}

export async function createOfferLetter(input: OfferLetterInput, meta: AuditMeta): Promise<DocumentCreated> {
  await findActiveEmployee(input.employeeId);
  return prisma.$transaction(async (tx) => {
    const letter = await tx.offerLetter.create({
      data: { employeeId: input.employeeId, ...toColumns(input), createdById: meta.actorUserId },
    });
    await recordAudit(
      meta,
      { action: AUDIT_ACTIONS.offerLetterCreated, entityType: AUDIT_ENTITIES.offerLetter, entityId: letter.id, after: letter },
      tx,
    );
    return { id: letter.id };
  });
}

/** Updates a letter in place. The previous terms stay in the audit log. */
export async function updateOfferLetter(id: string, input: OfferLetterInput, meta: AuditMeta): Promise<DocumentCreated> {
  const before = await prisma.offerLetter.findUnique({ where: { id }, include: { employee: { select: { deletedAt: true } } } });
  if (!before || before.employee.deletedAt) throw HttpError.notFound("Offer letter not found.");
  if (before.employeeId !== input.employeeId) {
    throw HttpError.badRequest("An offer letter cannot be moved to another employee.");
  }
  const { employee: _employee, ...previous } = before;
  return prisma.$transaction(async (tx) => {
    const letter = await tx.offerLetter.update({ where: { id }, data: toColumns(input) });
    await recordAudit(
      meta,
      { action: AUDIT_ACTIONS.offerLetterUpdated, entityType: AUDIT_ENTITIES.offerLetter, entityId: id, before: previous, after: letter },
      tx,
    );
    return { id };
  });
}

/** The employee's current (latest) offer letter, or null if none was made yet. */
export async function getLatestOfferLetter(employeeId: string): Promise<OfferLetterDocument | null> {
  await findActiveEmployee(employeeId);
  const latest = await prisma.offerLetter.findFirst({
    where: { employeeId },
    orderBy: { createdAt: "desc" },
    select: { id: true },
  });
  return latest ? getOfferLetter(latest.id) : null;
}

export async function getOfferLetter(id: string): Promise<OfferLetterDocument> {
  const [letter, settings] = await Promise.all([
    prisma.offerLetter.findUnique({ where: { id }, include: { employee: true } }),
    getCompanySettings(),
  ]);
  if (!letter || letter.employee.deletedAt) throw HttpError.notFound("Offer letter not found.");

  const basic = money(letter.basic);
  const hra = money(letter.hra);
  const fixedAllowance = money(letter.fixedAllowance);
  const monthlyTotal = sum([basic, hra, fixedAllowance]);
  return {
    id: letter.id,
    issueDate: toIsoDate(letter.issueDate),
    designation: letter.designation,
    department: letter.department,
    joiningDate: toIsoDate(letter.joiningDate),
    endDate: letter.endDate ? toIsoDate(letter.endDate) : null,
    employmentType: letter.employmentType,
    workLocation: letter.workLocation,
    workingDays: letter.workingDays,
    noticePeriodDays: letter.noticePeriodDays,
    basic,
    hra,
    fixedAllowance,
    monthlyTotal,
    annualTotal: money(monthlyTotal * MONTHS_PER_YEAR),
    bondApplicable: letter.bondApplicable,
    bondMonths: letter.bondMonths,
    bondAmount: letter.bondAmount === null ? null : money(letter.bondAmount),
    duties: letter.duties,
    notes: letter.notes,
    employee: toDocumentEmployee(letter.employee),
    company: toLetterhead(settings),
  };
}

export async function deleteOfferLetter(id: string, meta: AuditMeta) {
  const letter = await prisma.offerLetter.findUnique({ where: { id } });
  if (!letter) throw HttpError.notFound("Offer letter not found.");
  await prisma.$transaction(async (tx) => {
    await tx.offerLetter.delete({ where: { id } });
    await recordAudit(
      meta,
      { action: AUDIT_ACTIONS.offerLetterDeleted, entityType: AUDIT_ENTITIES.offerLetter, entityId: id, before: letter },
      tx,
    );
  });
}
