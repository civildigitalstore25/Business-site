import { newPasswordSchema } from "@shared/schemas/auth";
import { prisma } from "../../src/lib/prisma";
import { DEMO_EMAIL_DOMAIN, DEMO_PEOPLE } from "./demo-data";
import { seedDemo } from "./demo";
import { seedRbac } from "./rbac";

async function main() {
  await seedRbac();
  console.log("✔ Roles and permissions");

  if (process.env.NODE_ENV === "production") {
    console.log("NODE_ENV=production: demo data skipped. Create the first admin with `npm run admin:create`.");
    return;
  }

  const password = process.env.SEED_DEFAULT_PASSWORD ?? "";
  const check = newPasswordSchema.safeParse(password);
  if (!check.success) {
    throw new Error(
      `SEED_DEFAULT_PASSWORD must be set to a valid password (${check.error.issues[0]?.message}).`,
    );
  }
  await seedDemo(password);
  console.log("✔ Demo company, departments, designations and employees");
  console.log("\nDemo sign-in accounts (password = SEED_DEFAULT_PASSWORD from .env):");
  for (const p of DEMO_PEOPLE.filter((x) => x.login)) {
    console.log(`  ${`${p.login}@${DEMO_EMAIL_DOMAIN}`.padEnd(32)} ${p.roles.join(", ")}`);
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
