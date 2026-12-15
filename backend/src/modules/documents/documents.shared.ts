import Decimal from "decimal.js";
import type { CompanyLetterhead, DocumentEmployee } from "@shared/types/api";
import type { CompanySettings } from "../../generated/prisma/client";
import { prisma } from "../../lib/prisma";
import { HttpError } from "../../utils/http-error";
import { toIsoDate } from "../../utils/dates";

type DecimalLike = { toString(): string } | number | string;

/** Rounds to paise, half away from zero. */
export function money(value: DecimalLike): number {
  return new Decimal(value.toString()).toDecimalPlaces(2, Decimal.ROUND_HALF_UP).toNumber();
}

export function sum(values: readonly number[]): number {
  return values.reduce((acc, v) => acc.plus(v), new Decimal(0)).toDecimalPlaces(2).toNumber();
}

export function toLetterhead(s: CompanySettings): CompanyLetterhead {
  const join = (parts: Array<string | null>) => parts.filter(Boolean).join(", ") || null;
  return {
    companyName: s.companyName,
    brandName: s.brandName ?? s.companyName,
    brandSuffix: s.brandSuffix,
    servicesLine: s.servicesLine,
    address: join([s.addressLine1, s.addressLine2, s.city, s.state, s.country]),
    location: join([s.city, s.state]),
    website: s.website,
    email: s.email,
    phone: s.phone,
    signatoryName: s.signatoryName ?? "Authorized Signatory",
    signatoryDesignation: s.signatoryDesignation,
    documentFooter: s.documentFooter,
  };
}

interface EmployeeRow {
  id: string;
  employeeCode: string;
  firstName: string;
  lastName: string;
  joiningDate: Date;
}

export function toDocumentEmployee(e: EmployeeRow): DocumentEmployee {
  return {
    id: e.id,
    employeeCode: e.employeeCode,
    firstName: e.firstName,
    fullName: `${e.firstName} ${e.lastName}`.trim(),
    joiningDate: toIsoDate(e.joiningDate),
  };
}

/** Documents can only be issued to employees that have not been removed. */
export async function findActiveEmployee(id: string) {
  const employee = await prisma.employee.findFirst({
    where: { id, deletedAt: null },
    include: { designation: { select: { title: true } }, department: { select: { name: true } } },
  });
  if (!employee) throw HttpError.notFound("Employee not found.");
  return employee;
}
