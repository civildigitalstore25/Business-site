import type { Request } from "express";
import { prisma, type Db } from "../../lib/prisma";
import type { Prisma } from "../../generated/prisma/client";

export interface AuditMeta {
  actorUserId: string | null;
  ipAddress: string | null;
  userAgent: string | null;
}

export interface AuditEntry {
  action: string;
  entityType: string;
  entityId?: string | null;
  before?: unknown;
  after?: unknown;
}

const SECRET_KEYS = new Set(["passwordHash", "password", "tokenHash"]);

/** Removes credential fields before anything is written to the audit trail. */
function scrub(value: unknown): Prisma.InputJsonValue | undefined {
  if (value === undefined || value === null) return undefined;
  return JSON.parse(
    JSON.stringify(value, (key, v) => (SECRET_KEYS.has(key) ? undefined : v)),
  ) as Prisma.InputJsonValue;
}

export function auditMeta(req: Request): AuditMeta {
  return {
    actorUserId: req.auth?.userId ?? null,
    ipAddress: req.ip ?? null,
    userAgent: req.get("user-agent")?.slice(0, 500) ?? null,
  };
}

/**
 * Writes an audit record. Pass the transaction client so the audit entry commits
 * (or rolls back) together with the change it describes.
 */
export async function recordAudit(meta: AuditMeta, entry: AuditEntry, db: Db = prisma) {
  await db.auditLog.create({
    data: {
      actorUserId: meta.actorUserId,
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      action: entry.action,
      entityType: entry.entityType,
      entityId: entry.entityId ?? null,
      before: scrub(entry.before),
      after: scrub(entry.after),
    },
  });
}
