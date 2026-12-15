import type { DashboardOverview, NameCount } from "@shared/types/api";
import { prisma } from "../../lib/prisma";
import { addMonths, startOfMonth, todayInZone, toIsoDate } from "../../utils/dates";
import { getCompanySettings } from "../settings/settings.service";
import {
  CURRENT_STATUSES,
  employeeScope,
  monthlyCounts,
  upcomingEvents,
} from "./dashboard.queries";

const TREND_MONTHS = 12;
const UPCOMING_DAYS = 30;
const LIST_LIMIT = 8;

const personSelect = {
  id: true,
  employeeCode: true,
  firstName: true,
  lastName: true,
  department: { select: { name: true } },
} as const;

export interface DashboardFilters {
  departmentId?: string;
}

export async function getOverview(filters: DashboardFilters): Promise<DashboardOverview> {
  const settings = await getCompanySettings();
  const today = todayInZone(settings.timezone);
  const monthStart = startOfMonth(today);
  const trendStart = addMonths(monthStart, -(TREND_MONTHS - 1));
  const scope = employeeScope(filters.departmentId);
  const current = { ...scope, status: { in: CURRENT_STATUSES } };

  const [total, active, newJoiners, byDept, byStatus, byType, joinDates, people, recent, activity] =
    await Promise.all([
      prisma.employee.count({ where: scope }),
      prisma.employee.count({ where: current }),
      prisma.employee.count({ where: { ...scope, joiningDate: { gte: monthStart } } }),
      prisma.employee.groupBy({ by: ["departmentId"], where: current, _count: { _all: true } }),
      prisma.employee.groupBy({ by: ["status"], where: scope, _count: { _all: true } }),
      prisma.employee.groupBy({ by: ["employmentType"], where: current, _count: { _all: true } }),
      prisma.employee.findMany({
        where: { ...scope, joiningDate: { gte: trendStart } },
        select: { joiningDate: true },
      }),
      prisma.employee.findMany({
        where: current,
        select: { ...personSelect, dateOfBirth: true, joiningDate: true },
      }),
      prisma.employee.findMany({
        where: scope,
        orderBy: { joiningDate: "desc" },
        take: LIST_LIMIT,
        select: { ...personSelect, joiningDate: true, designation: { select: { title: true } } },
      }),
      prisma.auditLog.findMany({
        where: { NOT: { action: { startsWith: "auth." } } },
        orderBy: { createdAt: "desc" },
        take: LIST_LIMIT,
        select: { id: true, action: true, entityType: true, createdAt: true, actor: { select: { email: true } } },
      }),
    ]);

  const departments = await prisma.department.findMany({
    where: { id: { in: byDept.map((d) => d.departmentId).filter((id): id is string => !!id) } },
    select: { id: true, name: true },
  });
  const deptName = new Map(departments.map((d) => [d.id, d.name]));
  const sortDesc = (rows: NameCount[]) => rows.sort((a, b) => b.count - a.count);

  return {
    generatedAt: new Date().toISOString(),
    headcount: { total, active, inactive: total - active, newJoinersThisMonth: newJoiners },
    byDepartment: sortDesc(
      byDept.map((d) => ({
        name: d.departmentId ? (deptName.get(d.departmentId) ?? "Unknown") : "Unassigned",
        count: d._count._all,
      })),
    ),
    byStatus: sortDesc(byStatus.map((s) => ({ name: s.status, count: s._count._all }))),
    byEmploymentType: sortDesc(byType.map((t) => ({ name: t.employmentType, count: t._count._all }))),
    joiningTrend: monthlyCounts(joinDates.map((j) => j.joiningDate), trendStart, TREND_MONTHS),
    upcomingBirthdays: upcomingEvents(people, (p) => p.dateOfBirth, today, UPCOMING_DAYS, false).slice(0, LIST_LIMIT),
    upcomingAnniversaries: upcomingEvents(people, (p) => p.joiningDate, today, UPCOMING_DAYS, true).slice(0, LIST_LIMIT),
    recentJoiners: recent.map((r) => ({
      employeeId: r.id,
      employeeCode: r.employeeCode,
      name: `${r.firstName} ${r.lastName}`,
      department: r.department?.name ?? null,
      designation: r.designation?.title ?? null,
      date: toIsoDate(r.joiningDate),
    })),
    recentActivity: activity.map((a) => ({
      id: a.id,
      action: a.action,
      entityType: a.entityType,
      actor: a.actor?.email ?? null,
      createdAt: a.createdAt.toISOString(),
    })),
  };
}
