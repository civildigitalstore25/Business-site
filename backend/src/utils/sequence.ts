import type { Db } from "../lib/prisma";

/**
 * Atomically increments and returns a named counter. The row lock taken by the upsert
 * serialises concurrent callers; run it inside the transaction that uses the number so
 * a rollback does not leave a gap.
 */
export async function nextSequenceValue(db: Db, key: string): Promise<number> {
  const row = await db.sequence.upsert({
    where: { key },
    create: { key, value: 1 },
    update: { value: { increment: 1 } },
  });
  return row.value;
}

export const SEQUENCE_KEYS = {
  /** One counter per department code, e.g. employee_code:ENG. */
  employeeCode: (deptCode: string) => `employee_code:${deptCode}`,
} as const;
