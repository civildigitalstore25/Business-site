import type { NotificationItem } from "@shared/types/api";
import { prisma, type Db } from "../../lib/prisma";
import { HttpError } from "../../utils/http-error";

export interface NewNotification {
  userId: string;
  type: string;
  title: string;
  body?: string;
  link?: string;
}

/** Used by other modules (leave, payroll, offers…) to notify a user in-app. */
export async function notify(input: NewNotification | NewNotification[], db: Db = prisma) {
  const rows = Array.isArray(input) ? input : [input];
  if (rows.length) await db.notification.createMany({ data: rows });
}

function toItem(n: {
  id: string; type: string; title: string; body: string | null;
  link: string | null; readAt: Date | null; createdAt: Date;
}): NotificationItem {
  return { ...n, readAt: n.readAt?.toISOString() ?? null, createdAt: n.createdAt.toISOString() };
}

export async function listForUser(userId: string, page: number, pageSize: number) {
  const where = { userId };
  const [rows, total, unread] = await Promise.all([
    prisma.notification.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.notification.count({ where }),
    prisma.notification.count({ where: { userId, readAt: null } }),
  ]);
  return { items: rows.map(toItem), total, unread };
}

/** Scoped by userId so one user can never mark another user's notification. */
export async function markRead(userId: string, id: string) {
  const result = await prisma.notification.updateMany({
    where: { id, userId, readAt: null },
    data: { readAt: new Date() },
  });
  if (result.count === 0) {
    const exists = await prisma.notification.count({ where: { id, userId } });
    if (!exists) throw HttpError.notFound();
  }
}

export async function markAllRead(userId: string) {
  await prisma.notification.updateMany({
    where: { userId, readAt: null },
    data: { readAt: new Date() },
  });
}
