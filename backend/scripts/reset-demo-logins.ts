/**
 * Dev-only: reset known passwords on existing HRMS login accounts.
 */
import { prisma } from "../src/lib/prisma";
import { hashPassword } from "../src/modules/auth/password";
import { DEMO_EMAIL_DOMAIN, DEMO_PEOPLE } from "../prisma/seed/demo-data";

const DEMO_PASSWORD = "Dev-llt5MvFR1lHE!9";
const ADMIN_EMAIL = "civildigitalstore25@gmail.com";
const ADMIN_PASSWORD = "CivilDigitalStore25@#";

async function main() {
  const demoEmails = DEMO_PEOPLE.filter((p) => p.login).map(
    (p) => `${p.login}@${DEMO_EMAIL_DOMAIN}`,
  );
  const demoHash = await hashPassword(DEMO_PASSWORD);
  const demo = await prisma.user.updateMany({
    where: { email: { in: demoEmails } },
    data: {
      passwordHash: demoHash,
      isActive: true,
      deletedAt: null,
      failedLoginCount: 0,
      lockedUntil: null,
      mustChangePassword: false,
    },
  });
  console.log(`updated demo users: ${demo.count}`);

  const adminHash = await hashPassword(ADMIN_PASSWORD);
  const admin = await prisma.user.updateMany({
    where: { email: ADMIN_EMAIL },
    data: {
      passwordHash: adminHash,
      isActive: true,
      deletedAt: null,
      failedLoginCount: 0,
      lockedUntil: null,
      mustChangePassword: false,
    },
  });
  console.log(`updated admin users: ${admin.count}`);
}

main()
  .catch((err) => {
    console.error(err instanceof Error ? err.stack ?? err.message : err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
