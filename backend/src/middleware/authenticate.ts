import type { NextFunction, Request, Response } from "express";
import type { PermissionKey } from "@shared/constants/permissions";
import { HttpError } from "../utils/http-error";
import { COOKIE_NAMES } from "../modules/auth/auth.constants";
import { loadSession } from "../modules/auth/session";
import { verifyAccessToken } from "../modules/auth/tokens";

function readToken(req: Request): string | undefined {
  const header = req.get("authorization");
  if (header?.startsWith("Bearer ")) return header.slice(7);
  return req.cookies?.[COOKIE_NAMES.access];
}

/** Verifies the access token and loads the user's current roles and permissions. */
export async function authenticate(req: Request, _res: Response, next: NextFunction) {
  const token = readToken(req);
  if (!token) throw new HttpError(401, "TOKEN_MISSING", "Authentication required.");
  const claims = verifyAccessToken(token);
  if (!claims) throw new HttpError(401, "TOKEN_INVALID", "Your session has expired.");

  const session = await loadSession(claims.sub);
  if (!session) throw new HttpError(401, "TOKEN_INVALID", "Your session has expired.");

  // Tokens issued before the last password change are no longer valid.
  if (session.passwordChangedAt && claims.iat < Math.floor(session.passwordChangedAt.getTime() / 1000)) {
    throw new HttpError(401, "TOKEN_INVALID", "Your session has expired.");
  }

  // Accounts with a temporary password may only identify themselves and change it.
  if (session.context.mustChangePassword && !PASSWORD_CHANGE_ALLOWED.has(req.baseUrl + req.path)) {
    throw new HttpError(403, "PASSWORD_CHANGE_REQUIRED", "Please change your password to continue.");
  }

  req.auth = session.context;
  next();
}

const PASSWORD_CHANGE_ALLOWED = new Set([
  "/api/v1/auth/me",
  "/api/v1/auth/change-password",
  "/api/v1/auth/logout-all",
]);

/** Allows the request if the user holds at least one of the given permissions. */
export function requirePermission(...required: PermissionKey[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const auth = req.auth;
    if (!auth) throw HttpError.unauthorized();
    if (!required.some((p) => auth.permissions.has(p))) throw HttpError.forbidden();
    next();
  };
}

/** For self-service routes: the user must be linked to an employee record. */
export function requireEmployee(req: Request, _res: Response, next: NextFunction) {
  if (!req.auth) throw HttpError.unauthorized();
  if (!req.auth.employeeId) {
    throw HttpError.forbidden("Your account is not linked to an employee profile.");
  }
  next();
}

export function getAuth(req: Request) {
  if (!req.auth) throw HttpError.unauthorized();
  return req.auth;
}
