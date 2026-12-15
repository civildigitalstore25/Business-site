import { timingSafeEqual } from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import { HttpError } from "../utils/http-error";
import { COOKIE_NAMES, CSRF_HEADER } from "../modules/auth/auth.constants";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

/**
 * Double-submit CSRF protection for cookie-authenticated, state-changing requests.
 * Requests authenticated with an Authorization header carry no ambient credentials
 * and are exempt. Login is exempt because no session cookie exists yet.
 */
export function csrfProtection(req: Request, _res: Response, next: NextFunction) {
  if (SAFE_METHODS.has(req.method)) return next();
  const usesCookies = Boolean(req.cookies?.[COOKIE_NAMES.access] || req.cookies?.[COOKIE_NAMES.refresh]);
  if (!usesCookies || req.get("authorization")) return next();

  const cookie = req.cookies?.[COOKIE_NAMES.csrf];
  const header = req.get(CSRF_HEADER);
  if (!cookie || !header || !safeEqual(cookie, header)) {
    throw new HttpError(403, "CSRF_INVALID", "Security token missing or invalid. Please reload the page.");
  }
  next();
}
