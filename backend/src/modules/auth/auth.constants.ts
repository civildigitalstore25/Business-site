export const COOKIE_NAMES = {
  access: "hrms_at",
  refresh: "hrms_rt",
  /** Readable by JS (double-submit CSRF) and used by the web app as a "signed in" hint. */
  csrf: "hrms_csrf",
} as const;

export const COOKIE_PATHS = {
  access: "/api/v1",
  refresh: "/api/v1/auth",
  csrf: "/",
} as const;

export const CSRF_HEADER = "x-csrf-token";

export const JWT_ISSUER = "tomscope-hrms";
export const JWT_AUDIENCE = "tomscope-hrms-web";

export const LOGIN_POLICY = {
  maxFailedAttempts: 5,
  lockMinutes: 15,
  /** A rotated refresh token presented again within this window is treated as a
   *  concurrent-tab race, not theft. */
  refreshRaceGraceMs: 15_000,
} as const;

export const AUTH_ERRORS = {
  invalidCredentials: "Invalid email or password.",
  locked: "Too many failed attempts. Try again in a few minutes.",
  inactive: "Your account is inactive. Please contact HR.",
  sessionExpired: "Your session has expired. Please sign in again.",
} as const;
