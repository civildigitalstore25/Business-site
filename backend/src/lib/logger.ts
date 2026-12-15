import { pino } from "pino";
import { env, isProduction, isTest } from "../config/env";

export const logger = pino({
  level: isTest ? "silent" : isProduction ? "info" : "debug",
  // Never log credentials, tokens or cookies.
  redact: {
    paths: [
      "req.headers.authorization",
      "req.headers.cookie",
      "req.headers['x-csrf-token']",
      'res.headers["set-cookie"]',
      "*.password",
      "*.passwordHash",
      "*.currentPassword",
      "*.newPassword",
    ],
    censor: "[redacted]",
  },
  base: { service: "hrms-api", env: env.NODE_ENV },
});
