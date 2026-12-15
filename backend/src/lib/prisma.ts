import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";
import { env } from "../config/env";

function buildPgAdapterConfig(connectionString: string) {
  const url = new URL(connectionString);
  const isLocal = url.hostname === "localhost" || url.hostname === "127.0.0.1";
  const sslMode = url.searchParams.get("sslmode");

  // Supabase and managed PostgreSQL providers use TLS certs that can fail strict CA checks
  // under Node pg unless uselibpqcompat or rejectUnauthorized: false is configured.
  if (!isLocal && sslMode !== "disable" && sslMode !== "verify-full") {
    return { connectionString, ssl: { rejectUnauthorized: false } };
  }
  return { connectionString };
}

export const prisma = new PrismaClient({
  adapter: new PrismaPg(buildPgAdapterConfig(env.DATABASE_URL)),
});

/** Transaction client type, for services that take part in a caller's transaction. */
export type Tx = Parameters<Parameters<typeof prisma.$transaction>[0]>[0];
export type Db = typeof prisma | Tx;
