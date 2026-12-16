import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";
import { env } from "../config/env";

function buildPgAdapterConfig(connectionString: string) {
  const url = new URL(connectionString);
  const isLocal = url.hostname === "localhost" || url.hostname === "127.0.0.1";
  const sslMode = url.searchParams.get("sslmode");
  const poolMax = process.env.VERCEL ? 1 : 10;
  const connectionTimeoutMillis = 10_000;

  // Supabase and managed PostgreSQL providers use TLS certs that can fail strict CA checks
  // under Node pg unless uselibpqcompat or rejectUnauthorized: false is configured.
  if (!isLocal && sslMode !== "disable" && sslMode !== "verify-full") {
    return {
      connectionString,
      max: poolMax,
      connectionTimeoutMillis,
      ssl: { rejectUnauthorized: false },
    };
  }
  return { connectionString, max: poolMax, connectionTimeoutMillis };
}

const globalForPrisma = globalThis as typeof globalThis & {
  __hrmsPrisma?: PrismaClient;
};

export const prisma =
  globalForPrisma.__hrmsPrisma ??
  new PrismaClient({
    adapter: new PrismaPg(buildPgAdapterConfig(env.DATABASE_URL)),
    // Remote Postgres (Supabase) can exceed Prisma's 5s interactive default.
    transactionOptions: { maxWait: 10_000, timeout: 20_000 },
  });

if (process.env.NODE_ENV !== "production" || process.env.VERCEL) {
  globalForPrisma.__hrmsPrisma = prisma;
}

/** Transaction client type, for services that take part in a caller's transaction. */
export type Tx = Parameters<Parameters<typeof prisma.$transaction>[0]>[0];
export type Db = typeof prisma | Tx;
