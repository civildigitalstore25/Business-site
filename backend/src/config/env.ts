import { z } from "zod";

const secret = z.string().min(32, "must be at least 32 characters");

function resolveAppUrl(raw?: string): string {
  const trimmed = raw?.trim();
  if (trimmed) return trimmed;
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return "http://localhost:3000";
}

function resolveCookieSecure(raw?: string, nodeEnv?: string): boolean {
  if (raw === "true") return true;
  if (raw === "false") return false;
  return nodeEnv === "production";
}

/** Encodes any raw '@' inside the DB password if the user pasted an unencoded URL. */
function normalizeDatabaseUrl(raw?: string): string | undefined {
  const trimmed = raw?.trim();
  if (!trimmed) return undefined;
  const schemeIdx = trimmed.indexOf("://");
  if (schemeIdx === -1) return trimmed;
  const rest = trimmed.slice(schemeIdx + 3);
  const slashIdx = rest.indexOf("/");
  const authority = slashIdx === -1 ? rest : rest.slice(0, slashIdx);
  const lastAt = authority.lastIndexOf("@");
  if (lastAt === -1) return trimmed;
  const userInfo = authority.slice(0, lastAt);
  const colonIdx = userInfo.indexOf(":");
  if (colonIdx === -1) return trimmed;
  const user = userInfo.slice(0, colonIdx);
  const pass = userInfo.slice(colonIdx + 1);
  if (!pass.includes("@")) return trimmed;
  const safePass = pass.replace(/@/g, "%40");
  const suffix = slashIdx === -1 ? "" : rest.slice(slashIdx);
  return `${trimmed.slice(0, schemeIdx + 3)}${user}:${safePass}@${authority.slice(lastAt + 1)}${suffix}`;
}

const envSchema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    API_PORT: z.coerce.number().int().positive().default(4000),
    APP_URL: z.string().url(),
    CORS_ORIGINS: z.string().default(""),
    DATABASE_URL: z.string().url(),
    JWT_ACCESS_SECRET: secret,
    JWT_REFRESH_SECRET: secret,
    JWT_ACCESS_TTL: z.string().default("15m"),
    REFRESH_TOKEN_TTL_DAYS: z.coerce.number().int().min(1).max(90).default(7),
    COOKIE_SECURE: z.boolean(),
    TRUST_PROXY: z.coerce.number().int().min(0).default(0),
    COMPANY_NAME: z.string().min(1).optional(),
    FILE_STORAGE_PATH: z.string().min(1).default("./storage"),
    SMTP_HOST: z.string().optional(),
    SMTP_PORT: z.coerce.number().int().positive().default(587),
    SMTP_USER: z.string().optional(),
    SMTP_PASSWORD: z.string().optional(),
    SMTP_FROM: z.string().optional(),
  })
  .refine((e) => e.JWT_ACCESS_SECRET !== e.JWT_REFRESH_SECRET, {
    path: ["JWT_REFRESH_SECRET"],
    message: "must differ from JWT_ACCESS_SECRET",
  })
  .refine((e) => e.NODE_ENV !== "production" || e.COOKIE_SECURE, {
    path: ["COOKIE_SECURE"],
    message: "must be true in production",
  });

export type Env = z.infer<typeof envSchema>;

function loadEnv(): Env {
  const nodeEnv = process.env.NODE_ENV ?? "development";
  // Reuse the website's existing SMTP_PASS / SMTP_USER when SMTP_PASSWORD / SMTP_FROM are unset.
  const smtpPass = (process.env.SMTP_PASSWORD || process.env.SMTP_PASS)?.replace(/\s/g, "") || undefined;
  const trustProxy = process.env.TRUST_PROXY ?? (process.env.VERCEL ? "1" : "0");

  const parsed = envSchema.safeParse({
    ...process.env,
    DATABASE_URL: normalizeDatabaseUrl(process.env.DATABASE_URL),
    APP_URL: resolveAppUrl(process.env.APP_URL),
    COOKIE_SECURE: resolveCookieSecure(process.env.COOKIE_SECURE, nodeEnv),
    TRUST_PROXY: trustProxy,
    SMTP_PASSWORD: smtpPass,
    SMTP_FROM: process.env.SMTP_FROM?.trim() || process.env.SMTP_USER?.trim() || undefined,
  });

  if (!parsed.success) {
    const problems = parsed.error.issues
      .map((i) => `  - ${i.path.join(".")}: ${i.message}`)
      .join("\n");
    // Fail fast: never start with a half-configured security setup.
    throw new Error(`Invalid environment configuration:\n${problems}`);
  }
  return parsed.data;
}

export const env = loadEnv();

const configuredOrigins = env.CORS_ORIGINS.split(",")
  .map((o) => o.trim())
  .filter(Boolean);

const defaultOrigins = [env.APP_URL];
if (process.env.VERCEL_URL) {
  const previewOrigin = `https://${process.env.VERCEL_URL}`;
  if (!defaultOrigins.includes(previewOrigin)) defaultOrigins.push(previewOrigin);
}

export const corsOrigins = configuredOrigins.length > 0 ? configuredOrigins : defaultOrigins;

export const isProduction = env.NODE_ENV === "production";
export const isTest = env.NODE_ENV === "test";
