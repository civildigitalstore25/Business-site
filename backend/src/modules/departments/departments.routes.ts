import { Router, type Request, type Response } from "express";
import { PERMISSIONS } from "@shared/constants/permissions";
import { authenticate, requirePermission } from "../../middleware/authenticate";
import { prisma } from "../../lib/prisma";
import { ok } from "../../utils/response";

// Phase 1: read-only list (used by dashboard filters). CRUD arrives with Phase 2.
export const departmentsRouter = Router();

departmentsRouter.get(
  "/",
  authenticate,
  requirePermission(PERMISSIONS.dashboardView, PERMISSIONS.employeesRead, PERMISSIONS.orgManage),
  async (_req: Request, res: Response) => {
    const rows = await prisma.department.findMany({
      where: { archivedAt: null },
      orderBy: { name: "asc" },
      select: { id: true, name: true, code: true, parentId: true },
    });
    return ok(res, rows);
  },
);
