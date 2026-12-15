import { randomBytes } from "node:crypto";
import { ROLE_KEYS } from "@shared/constants/permissions";
import type { CreateEmployeeInput, EmployeeListQuery, UpdateEmployeeInput } from "@shared/schemas/employee";
import type { EmployeeCreated, EmployeeFormOptions } from "@shared/types/api";
import type { Prisma } from "../../generated/prisma/client";
import { prisma } from "../../lib/prisma";
import { HttpError } from "../../utils/http-error";
import { paginationMeta } from "../../utils/pagination";
import { AUDIT_ACTIONS, AUDIT_ENTITIES } from "../audit/audit.actions";
import { recordAudit, type AuditMeta } from "../audit/audit.service";
import { hashPassword } from "../auth/password";
import { generateEmployeeCode } from "./employee-code";
import { listInclude, toColumns, toDetail, toListItem } from "./employees.mapper";

const active = { deletedAt: null } as const;

export async function listEmployees(q: EmployeeListQuery) {
  const terms = q.search?.split(/\s+/).filter(Boolean) ?? [];
  const where: Prisma.EmployeeWhereInput = {
    ...active,
    ...(q.departmentId ? { departmentId: q.departmentId } : {}),
    ...(q.status ? { status: q.status } : {}),
    AND: terms.map((t) => ({
      OR: [
        { firstName: { contains: t, mode: "insensitive" } },
        { lastName: { contains: t, mode: "insensitive" } },
        { employeeCode: { contains: t, mode: "insensitive" } },
        { companyEmail: { contains: t, mode: "insensitive" } },
      ],
    })),
  };
  const [total, rows] = await prisma.$transaction([
    prisma.employee.count({ where }),
    prisma.employee.findMany({
      where,
      include: listInclude,
      orderBy: [{ firstName: "asc" }, { lastName: "asc" }],
      skip: (q.page - 1) * q.pageSize,
      take: q.pageSize,
    }),
  ]);
  return { rows: rows.map(toListItem), meta: paginationMeta(q.page, q.pageSize, total) };
}

async function findOrThrow(id: string) {
  const e = await prisma.employee.findFirst({ where: { id, ...active } });
  if (!e) throw HttpError.notFound("Employee not found.");
  return e;
}

export async function getEmployee(id: string) {
  return toDetail(await findOrThrow(id));
}

export async function getFormOptions(): Promise<EmployeeFormOptions> {
  const [departments, designations, managers] = await Promise.all([
    prisma.department.findMany({ where: { archivedAt: null }, orderBy: { name: "asc" } }),
    prisma.designation.findMany({ where: { archivedAt: null }, orderBy: { title: "asc" } }),
    prisma.employee.findMany({
      where: { ...active, status: { notIn: ["SEPARATED", "INACTIVE"] } },
      orderBy: [{ firstName: "asc" }, { lastName: "asc" }],
      select: { id: true, firstName: true, lastName: true, employeeCode: true },
    }),
  ]);
  return {
    departments: departments.map((d) => ({ id: d.id, label: d.name })),
    designations: designations.map((d) => ({ id: d.id, label: d.title, departmentId: d.departmentId })),
    managers: managers.map((m) => ({ id: m.id, label: `${m.firstName} ${m.lastName} (${m.employeeCode})` })),
  };
}

async function assertManager(managerId: string | null | undefined, selfId?: string) {
  if (!managerId) return;
  if (managerId === selfId) throw HttpError.validation([{ path: "reportingManagerId", message: "An employee cannot report to themselves" }]);
  const exists = await prisma.employee.count({ where: { id: managerId, ...active } });
  if (!exists) throw HttpError.validation([{ path: "reportingManagerId", message: "Select a valid manager" }]);
}

export async function createEmployee(input: CreateEmployeeInput, meta: AuditMeta): Promise<EmployeeCreated> {
  const { createLogin, ...fields } = input;
  const data = toColumns(fields);
  await assertManager(data.reportingManagerId);

  const tempPassword = createLogin ? `${randomBytes(9).toString("base64url")}#7a` : null;
  const passwordHash = tempPassword ? await hashPassword(tempPassword) : null;

  const employee = await prisma.$transaction(async (tx) => {
    let userId: string | null = null;
    if (passwordHash && data.companyEmail) {
      if (await tx.user.count({ where: { email: data.companyEmail } })) {
        throw HttpError.conflict("A login with this company email already exists.");
      }
      const role = await tx.role.findUniqueOrThrow({ where: { key: ROLE_KEYS.employee } });
      const user = await tx.user.create({
        data: {
          email: data.companyEmail,
          passwordHash,
          mustChangePassword: true,
          roles: { create: { roleId: role.id, assignedById: meta.actorUserId } },
        },
      });
      userId = user.id;
    }
    const created = await tx.employee.create({
      data: {
        ...data,
        firstName: fields.firstName,
        lastName: fields.lastName,
        joiningDate: data.joiningDate!,
        employeeCode: await generateEmployeeCode(tx, data.departmentId),
        userId,
      },
    });
    await recordAudit(
      meta,
      { action: AUDIT_ACTIONS.employeeCreated, entityType: AUDIT_ENTITIES.employee, entityId: created.id, after: created },
      tx,
    );
    return created;
  });

  return {
    employee: toDetail(employee),
    login: tempPassword && data.companyEmail ? { email: data.companyEmail, tempPassword } : null,
  };
}

export async function updateEmployee(id: string, input: UpdateEmployeeInput, meta: AuditMeta) {
  const before = await findOrThrow(id);
  const data = toColumns(input);
  await assertManager(data.reportingManagerId, id);
  const after = await prisma.$transaction(async (tx) => {
    const updated = await tx.employee.update({ where: { id }, data });
    await recordAudit(
      meta,
      { action: AUDIT_ACTIONS.employeeUpdated, entityType: AUDIT_ENTITIES.employee, entityId: id, before, after: updated },
      tx,
    );
    return updated;
  });
  return toDetail(after);
}

/** Soft delete: the record is kept for history, and any linked login is disabled. */
export async function deleteEmployee(id: string, meta: AuditMeta) {
  const before = await findOrThrow(id);
  if (before.userId && before.userId === meta.actorUserId) {
    throw HttpError.badRequest("You cannot delete your own employee record.");
  }
  const now = new Date();
  await prisma.$transaction(async (tx) => {
    await tx.employee.update({ where: { id }, data: { deletedAt: now } });
    await tx.employee.updateMany({ where: { reportingManagerId: id }, data: { reportingManagerId: null } });
    await tx.department.updateMany({ where: { headEmployeeId: id }, data: { headEmployeeId: null } });
    if (before.userId) {
      await tx.user.update({ where: { id: before.userId }, data: { isActive: false } });
      await tx.refreshToken.updateMany({ where: { userId: before.userId, revokedAt: null }, data: { revokedAt: now } });
    }
    await recordAudit(
      meta,
      { action: AUDIT_ACTIONS.employeeDeleted, entityType: AUDIT_ENTITIES.employee, entityId: id, before },
      tx,
    );
  });
}
