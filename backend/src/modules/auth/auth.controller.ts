import type { Request, Response } from "express";
import { changePasswordSchema, loginSchema } from "@shared/schemas/auth";
import { getAuth } from "../../middleware/authenticate";
import { HttpError } from "../../utils/http-error";
import { noContent, ok } from "../../utils/response";
import { parseInput } from "../../utils/validate";
import { auditMeta } from "../audit/audit.service";
import { COOKIE_NAMES } from "./auth.constants";
import { clearAuthCookies, setAuthCookies } from "./auth.cookies";
import * as authService from "./auth.service";
import { buildSessionUser } from "./session";

export async function loginHandler(req: Request, res: Response) {
  const input = parseInput(loginSchema, req.body);
  const { tokens, session } = await authService.login(input, auditMeta(req));
  setAuthCookies(res, tokens);
  return ok(res, session);
}

export async function refreshHandler(req: Request, res: Response) {
  try {
    const { tokens } = await authService.refresh(req.cookies?.[COOKIE_NAMES.refresh], auditMeta(req));
    setAuthCookies(res, tokens);
    return noContent(res);
  } catch (err) {
    // A lost rotation race leaves the winning request's cookies in place.
    if (!(err instanceof HttpError && err.code === "TOKEN_ROTATED")) clearAuthCookies(res);
    throw err;
  }
}

export async function logoutHandler(req: Request, res: Response) {
  await authService.logout(req.cookies?.[COOKIE_NAMES.refresh], auditMeta(req));
  clearAuthCookies(res);
  return noContent(res);
}

export async function logoutAllHandler(req: Request, res: Response) {
  await authService.logoutAll(getAuth(req).userId, auditMeta(req));
  clearAuthCookies(res);
  return noContent(res);
}

export async function meHandler(req: Request, res: Response) {
  const session = await buildSessionUser(getAuth(req).userId);
  if (!session) throw HttpError.unauthorized();
  return ok(res, session);
}

export async function changePasswordHandler(req: Request, res: Response) {
  const input = parseInput(changePasswordSchema, req.body);
  const tokens = await authService.changePassword(getAuth(req).userId, input, auditMeta(req));
  setAuthCookies(res, tokens);
  return noContent(res);
}
