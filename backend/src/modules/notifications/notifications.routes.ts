import { Router, type Request, type Response } from "express";
import { z } from "zod";
import { authenticate, getAuth } from "../../middleware/authenticate";
import { paginationMeta, paginationSchema } from "../../utils/pagination";
import { noContent, ok } from "../../utils/response";
import { parseInput } from "../../utils/validate";
import { listForUser, markAllRead, markRead } from "./notifications.service";

const idParams = z.object({ id: z.string().uuid() });

export const notificationsRouter = Router();
notificationsRouter.use(authenticate);

notificationsRouter.get("/", async (req: Request, res: Response) => {
  const { page, pageSize } = parseInput(paginationSchema, req.query);
  const { items, total, unread } = await listForUser(getAuth(req).userId, page, pageSize);
  return ok(res, { items, unread }, 200, paginationMeta(page, pageSize, total));
});

notificationsRouter.post("/read-all", async (req: Request, res: Response) => {
  await markAllRead(getAuth(req).userId);
  return noContent(res);
});

notificationsRouter.post("/:id/read", async (req: Request, res: Response) => {
  const { id } = parseInput(idParams, req.params);
  await markRead(getAuth(req).userId, id);
  return noContent(res);
});
