import { env } from "../../config/env";
import { prisma, type Db } from "../../lib/prisma";
import { DEFAULT_COMPANY_IDENTITY } from "./company-defaults";

export const COMPANY_SETTINGS_ID = 1;

/** Returns the single company settings row, creating it from defaults on first use. */
export async function getCompanySettings(db: Db = prisma) {
  const existing = await db.companySettings.findUnique({ where: { id: COMPANY_SETTINGS_ID } });
  if (existing) return existing;
  return db.companySettings.upsert({
    where: { id: COMPANY_SETTINGS_ID },
    update: {},
    create: { id: COMPANY_SETTINGS_ID, ...DEFAULT_COMPANY_IDENTITY, companyName: env.COMPANY_NAME ?? DEFAULT_COMPANY_IDENTITY.companyName },
  });
}
