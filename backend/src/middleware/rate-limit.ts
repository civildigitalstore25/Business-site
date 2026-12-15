import { rateLimit } from "express-rate-limit";
import { isTest } from "../config/env";

const failure = (message: string) => ({
  success: false,
  error: { code: "TOO_MANY_REQUESTS", message },
});

/** Broad protection for the whole API. */
export const apiLimiter = rateLimit({
  windowMs: 15 * 60_000,
  limit: 1_000,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skip: () => isTest,
  message: failure("Too many requests. Please slow down."),
});

/** Login and refresh: limits credential stuffing per IP (account lockout covers per-user). */
export const authLimiter = rateLimit({
  windowMs: 15 * 60_000,
  limit: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skip: () => isTest,
  message: failure("Too many sign-in attempts. Try again later."),
});
