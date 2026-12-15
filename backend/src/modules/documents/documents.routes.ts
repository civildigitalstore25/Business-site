import { Router, type Request, type Response } from "express";
import { z } from "zod";
import { PERMISSIONS } from "@shared/constants/permissions";
import { documentListQuerySchema, offerLetterSchema, payslipSchema } from "@shared/schemas/documents";
import { authenticate, requirePermission } from "../../middleware/authenticate";
import { created, noContent, ok } from "../../utils/response";
import { parseInput } from "../../utils/validate";
import { auditMeta } from "../audit/audit.service";
import { getSalaryRates, listDocuments } from "./documents.service";
import * as offers from "./offer-letters.service";
import * as payslips from "./payslips.service";

const idParam = z.object({ id: z.string().uuid() });
const employeeParam = z.object({ employeeId: z.string().uuid() });
const P = PERMISSIONS;
const canOffer = requirePermission(P.offersCreate);
const canPayslip = requirePermission(P.payrollPublish);

export const documentsRouter = Router();
documentsRouter.use(authenticate);

documentsRouter.get("/", requirePermission(P.offersCreate, P.payrollPublish), async (req: Request, res: Response) => {
  const perms = req.auth!.permissions;
  const rows = await listDocuments(parseInput(documentListQuerySchema, req.query), {
    offerLetters: perms.has(P.offersCreate),
    payslips: perms.has(P.payrollPublish),
  });
  return ok(res, rows);
});

documentsRouter.post("/offer-letters", canOffer, async (req: Request, res: Response) =>
  created(res, await offers.createOfferLetter(parseInput(offerLetterSchema, req.body), auditMeta(req))),
);

documentsRouter.get("/offer-letters/latest/:employeeId", canOffer, async (req: Request, res: Response) =>
  ok(res, await offers.getLatestOfferLetter(parseInput(employeeParam, req.params).employeeId)),
);

documentsRouter.put("/offer-letters/:id", canOffer, async (req: Request, res: Response) => {
  const { id } = parseInput(idParam, req.params);
  return ok(res, await offers.updateOfferLetter(id, parseInput(offerLetterSchema, req.body), auditMeta(req)));
});

documentsRouter.get("/offer-letters/:id", canOffer, async (req: Request, res: Response) =>
  ok(res, await offers.getOfferLetter(parseInput(idParam, req.params).id)),
);

documentsRouter.delete("/offer-letters/:id", canOffer, async (req: Request, res: Response) => {
  await offers.deleteOfferLetter(parseInput(idParam, req.params).id, auditMeta(req));
  return noContent(res);
});

documentsRouter.get("/salary/:employeeId", canPayslip, async (req: Request, res: Response) =>
  ok(res, await getSalaryRates(parseInput(employeeParam, req.params).employeeId)),
);

documentsRouter.post("/payslips", canPayslip, async (req: Request, res: Response) => {
  const result = await payslips.generatePayslip(parseInput(payslipSchema, req.body), auditMeta(req));
  return ok(res, result, result.replaced ? 200 : 201);
});

documentsRouter.get("/payslips/:id", canPayslip, async (req: Request, res: Response) =>
  ok(res, await payslips.getPayslip(parseInput(idParam, req.params).id)),
);

documentsRouter.delete("/payslips/:id", canPayslip, async (req: Request, res: Response) => {
  await payslips.deletePayslip(parseInput(idParam, req.params).id, auditMeta(req));
  return noContent(res);
});
