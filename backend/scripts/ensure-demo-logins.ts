import { prisma } from "../src/lib/prisma";
import { hashPassword } from "../src/modules/auth/password";
import { DEMO_EMAIL_DOMAIN, DEMO_PEOPLE } from "../prisma/seed/demo-data";

const DEMO_PASSWORD = "Dev-llt5MvFR1lHE!9";

async function withRetry<T>(label: string, fn: () => Promise<T>, attempts = 4): Promise<T> {
  let last: unknown;
  for (let i = 1; i <= attempts; i++) {
    try {
      return await fn();
    } catch (err) {
      last = err;
      console.log(`retry ${label} (${i}/${attempts})`);
      await new Promise((r) => setTimeout(r, 1500 * i));
    }
  }
  throw last;
}

async function main() {
  const passwordHash = await hashPassword(DEMO_PASSWORD);
  const roles = await prisma.role.findMany({ select: { id: true, key: true } });
  const roleId = new Map(roles.map((r) => [r.key, r.id]));

  for (const person of DEMO_PEOPLE.filter((p) => p.login)) {
    const email = `${person.login}@${DEMO_EMAIL_DOMAIN}`;
    const existing = await withRetry(`find ${email}`, () =>
      prisma.user.findUnique({ where: { email }, select: { id: true } }),
    );

    const user =
      existing ??
      (await withRetry(`create ${email}`, () =>
        prisma.user.create({
          data: { email, passwordHash, mustChangePassword: false },
          select: { id: true },
        }),
      ));

    if (existing) {
      await withRetry(`password ${email}`, () =>
        prisma.user.update({
          where: { id: user.id },
          data: {
            passwordHash,
            isActive: true,
            deletedAt: null,
            failedLoginCount: 0,
            lockedUntil: null,
            mustChangePassword: false,
          },
        }),
      );
    }

    const grants = person.roles
      .map((key) => roleId.get(key))
      .filter((id): id is string => Boolean(id))
      .map((id) => ({ userId: user.id, roleId: id }));

    if (grants.length) {
      await withRetry(`roles ${email}`, () =>
        prisma.userRole.createMany({ data: grants, skipDuplicates: true }),
      );
    }
    console.log(`ready ${email}`);
  }
}

main()
  .catch((err) => {
    console.error(err instanceof Error ? err.stack ?? err.message : err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
