import type { EmployeeDetail, EmployeeListItem } from "@shared/types/api";
import type { EmployeeInput } from "@shared/schemas/employee";
import type { Prisma } from "../../generated/prisma/client";
import { fromIsoDate, toIsoDate } from "../../utils/dates";

export const listInclude = {
  department: { select: { name: true } },
  designation: { select: { title: true } },
} as const;

type ListRow = Prisma.EmployeeGetPayload<{ include: typeof listInclude }>;
type Row = Prisma.EmployeeGetPayload<object>;

export function toListItem(e: ListRow): EmployeeListItem {
  return {
    id: e.id,
    employeeCode: e.employeeCode,
    firstName: e.firstName,
    lastName: e.lastName,
    companyEmail: e.companyEmail,
    mobile: e.mobile,
    department: e.department?.name ?? null,
    designation: e.designation?.title ?? null,
    status: e.status,
    employmentType: e.employmentType,
    joiningDate: toIsoDate(e.joiningDate),
    hasLogin: e.userId !== null,
  };
}

export function toDetail(e: Row): EmployeeDetail {
  return {
    id: e.id,
    employeeCode: e.employeeCode,
    firstName: e.firstName,
    lastName: e.lastName,
    companyEmail: e.companyEmail,
    personalEmail: e.personalEmail,
    mobile: e.mobile,
    gender: e.gender,
    dateOfBirth: e.dateOfBirth ? toIsoDate(e.dateOfBirth) : null,
    departmentId: e.departmentId,
    designationId: e.designationId,
    reportingManagerId: e.reportingManagerId,
    employmentType: e.employmentType,
    status: e.status,
    workArrangement: e.workArrangement,
    joiningDate: toIsoDate(e.joiningDate),
    workLocation: e.workLocation,
    hasLogin: e.userId !== null,
  };
}

/** "" from the form means "not set". undefined means "leave unchanged" (PATCH). */
function blank<T extends string>(value: T | "" | undefined): T | null | undefined {
  if (value === undefined) return undefined;
  return value === "" ? null : value;
}

function date(value: string | undefined): Date | null | undefined {
  const v = blank(value);
  return v === undefined || v === null ? v : fromIsoDate(v);
}

/** Converts validated form input into Prisma column values. */
export function toColumns(input: Partial<EmployeeInput>) {
  return {
    firstName: input.firstName,
    lastName: input.lastName,
    companyEmail: blank(input.companyEmail),
    personalEmail: blank(input.personalEmail),
    mobile: blank(input.mobile),
    gender: blank(input.gender),
    dateOfBirth: date(input.dateOfBirth),
    departmentId: blank(input.departmentId),
    designationId: blank(input.designationId),
    reportingManagerId: blank(input.reportingManagerId),
    employmentType: input.employmentType,
    status: input.status,
    workArrangement: input.workArrangement,
    joiningDate: input.joiningDate ? fromIsoDate(input.joiningDate) : undefined,
    workLocation: blank(input.workLocation),
  };
}
