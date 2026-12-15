import { createRequire } from "node:module";
import { pino } from "pino";
import { env, isProduction, isTest } from "../config/env";

const require = createRequire(import.meta.url);

function hasPinoPretty(): boolean {
  try {
    require.resolve("pino-pretty");
    return true;
  } catch {
    return false;
  }
}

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
  ...(!isProduction && !isTest && hasPinoPretty()
    ? { transport: { target: "pino-pretty", options: { colorize: true } } }
    : {}),
});
