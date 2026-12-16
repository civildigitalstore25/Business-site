import { Router } from "express";
import { prisma } from "../lib/prisma";
import { authRouter } from "../modules/auth/auth.routes";
import { blogRouter } from "../modules/blog/blog.routes";
import { documentsRouter } from "../modules/documents/documents.routes";
import { departmentsRouter } from "../modules/departments/departments.routes";
import { employeesRouter } from "../modules/employees/employees.routes";
import { dashboardRouter } from "../modules/dashboard/dashboard.routes";
import { notificationsRouter } from "../modules/notifications/notifications.routes";

/** Mounted at /api/v1. Each module owns its routes, controller, service and validation. */
export const apiRouter = Router();

apiRouter.get("/health", async (_req, res) => {
  await prisma.$queryRaw`SELECT 1`;
  res.json({ success: true, data: { status: "ok" } });
});

apiRouter.use("/auth", authRouter);
apiRouter.use("/blog", blogRouter);
apiRouter.use("/dashboard", dashboardRouter);
apiRouter.use("/departments", departmentsRouter);
apiRouter.use("/documents", documentsRouter);
apiRouter.use("/employees", employeesRouter);
apiRouter.use("/notifications", notificationsRouter);
