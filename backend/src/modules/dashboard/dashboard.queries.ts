import type { PersonEvent } from "@shared/types/api";
import type { EmploymentStatus, Prisma } from "../../generated/prisma/client";
import { addDays, toIsoDate } from "../../utils/dates";

/** Statuses that count towards current headcount. */
export const CURRENT_STATUSES: EmploymentStatus[] = ["PROBATION", "ACTIVE", "NOTICE_PERIOD"];

export function employeeScope(departmentId?: string): Prisma.EmployeeWhereInput {
  return { deletedAt: null, ...(departmentId ? { departmentId } : {}) };
}

interface DatedPerson {
  id: string;
  employeeCode: string;
  firstName: string;
  lastName: string;
  department: { name: string } | null;
}

/**
 * Next occurrence of a month/day on or after `today` (all UTC-midnight dates).
 * 29 February is celebrated on 28 February in non-leap years.
 */
function nextOccurrence(source: Date, today: Date): Date {
  const build = (year: number) => {
    const month = source.getUTCMonth();
    let day = source.getUTCDate();
    const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    if (day > lastDay) day = lastDay;
    return new Date(Date.UTC(year, month, day));
  };
  const thisYear = build(today.getUTCFullYear());
  return thisYear >= today ? thisYear : build(today.getUTCFullYear() + 1);
}

/** People whose anniversary of `pick(person)` falls within the next `days` days. */
export function upcomingEvents<T extends DatedPerson>(
  people: T[],
  pick: (p: T) => Date | null,
  today: Date,
  days: number,
  withYears: boolean,
): PersonEvent[] {
  const horizon = addDays(today, days);
  const events: Array<PersonEvent & { sortKey: number }> = [];
  for (const p of people) {
    const source = pick(p);
    if (!source) continue;
    const next = nextOccurrence(source, today);
    if (next > horizon) continue;
    const years = next.getUTCFullYear() - source.getUTCFullYear();
    if (withYears && years < 1) continue; // joined this year: no anniversary yet
    events.push({
      employeeId: p.id,
      employeeCode: p.employeeCode,
      name: `${p.firstName} ${p.lastName}`,
      department: p.department?.name ?? null,
      date: toIsoDate(next),
      ...(withYears ? { years } : {}),
      sortKey: next.getTime(),
    });
  }
  return events
    .sort((a, b) => a.sortKey - b.sortKey)
    .map(({ sortKey: _sortKey, ...event }) => event);
}

/** Counts per month (YYYY-MM) for the last `months` months, including empty months. */
export function monthlyCounts(dates: Date[], firstMonth: Date, months: number) {
  const buckets = new Map<string, number>();
  for (let i = 0; i < months; i++) {
    const d = new Date(Date.UTC(firstMonth.getUTCFullYear(), firstMonth.getUTCMonth() + i, 1));
    buckets.set(toIsoDate(d).slice(0, 7), 0);
  }
  for (const date of dates) {
    const key = toIsoDate(date).slice(0, 7);
    if (buckets.has(key)) buckets.set(key, (buckets.get(key) ?? 0) + 1);
  }
  return [...buckets.entries()].map(([month, count]) => ({ month, count }));
}
