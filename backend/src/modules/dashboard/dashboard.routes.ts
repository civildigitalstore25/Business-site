import { Router, type Request, type Response } from "express";
import { z } from "zod";
import { PERMISSIONS } from "@shared/constants/permissions";
import { authenticate, requirePermission } from "../../middleware/authenticate";
import { ok } from "../../utils/response";
import { parseInput } from "../../utils/validate";
import { getOverview } from "./dashboard.service";

const overviewQuery = z.object({ departmentId: z.string().uuid().optional() });

export const dashboardRouter = Router();

dashboardRouter.get(
  "/overview",
  authenticate,
  requirePermission(PERMISSIONS.dashboardView),
  async (req: Request, res: Response) => {
    const filters = parseInput(overviewQuery, req.query);
    return ok(res, await getOverview(filters));
  },
);
