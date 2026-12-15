import { randomBytes } from "node:crypto";
import type { CookieOptions, Response } from "express";
import { env } from "../../config/env";
import { COOKIE_NAMES, COOKIE_PATHS } from "./auth.constants";
import { accessTokenMaxAgeMs, refreshTokenTtlMs } from "./tokens";

function base(path: string, httpOnly: boolean): CookieOptions {
  return { httpOnly, secure: env.COOKIE_SECURE, sameSite: "strict", path };
}

export interface IssuedTokens {
  accessToken: string;
  refreshToken: string;
}

export function setAuthCookies(res: Response, tokens: IssuedTokens): void {
  res.cookie(COOKIE_NAMES.access, tokens.accessToken, {
    ...base(COOKIE_PATHS.access, true),
    maxAge: accessTokenMaxAgeMs(),
  });
  res.cookie(COOKIE_NAMES.refresh, tokens.refreshToken, {
    ...base(COOKIE_PATHS.refresh, true),
    maxAge: refreshTokenTtlMs(),
  });
  res.cookie(COOKIE_NAMES.csrf, randomBytes(24).toString("base64url"), {
    ...base(COOKIE_PATHS.csrf, false),
    maxAge: refreshTokenTtlMs(),
  });
}

export function clearAuthCookies(res: Response): void {
  res.clearCookie(COOKIE_NAMES.access, base(COOKIE_PATHS.access, true));
  res.clearCookie(COOKIE_NAMES.refresh, base(COOKIE_PATHS.refresh, true));
  res.clearCookie(COOKIE_NAMES.csrf, base(COOKIE_PATHS.csrf, false));
}
