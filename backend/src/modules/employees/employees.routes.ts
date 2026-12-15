import { Router, type Request, type Response } from "express";
import { z } from "zod";
import { PERMISSIONS } from "@shared/constants/permissions";
import {
  createEmployeeSchema,
  employeeListQuerySchema,
  updateEmployeeSchema,
} from "@shared/schemas/employee";
import { authenticate, requirePermission } from "../../middleware/authenticate";
import { created, noContent, ok } from "../../utils/response";
import { parseInput } from "../../utils/validate";
import { auditMeta } from "../audit/audit.service";
import * as service from "./employees.service";

const idParam = z.object({ id: z.string().uuid() });
const P = PERMISSIONS;

export const employeesRouter = Router();
employeesRouter.use(authenticate);

employeesRouter.get("/", requirePermission(P.employeesRead), async (req: Request, res: Response) => {
  const { rows, meta } = await service.listEmployees(parseInput(employeeListQuerySchema, req.query));
  return ok(res, rows, 200, meta);
});

employeesRouter.get(
  "/form-options",
  requirePermission(P.employeesCreate, P.employeesUpdate),
  async (_req: Request, res: Response) => ok(res, await service.getFormOptions()),
);

employeesRouter.get("/:id", requirePermission(P.employeesRead), async (req: Request, res: Response) => {
  const { id } = parseInput(idParam, req.params);
  return ok(res, await service.getEmployee(id));
});

employeesRouter.post("/", requirePermission(P.employeesCreate), async (req: Request, res: Response) => {
  const input = parseInput(createEmployeeSchema, req.body);
  return created(res, await service.createEmployee(input, auditMeta(req)));
});

employeesRouter.patch("/:id", requirePermission(P.employeesUpdate), async (req: Request, res: Response) => {
  const { id } = parseInput(idParam, req.params);
  const input = parseInput(updateEmployeeSchema, req.body);
  return ok(res, await service.updateEmployee(id, input, auditMeta(req)));
});

employeesRouter.delete("/:id", requirePermission(P.employeesDeactivate), async (req: Request, res: Response) => {
  const { id } = parseInput(idParam, req.params);
  await service.deleteEmployee(id, auditMeta(req));
  return noContent(res);
});
