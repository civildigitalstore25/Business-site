import { prisma } from "../src/lib/prisma";

const users = await prisma.user.findMany({
  where: { deletedAt: null },
  select: {
    email: true,
    isActive: true,
    roles: { select: { role: { select: { key: true } } } },
  },
  orderBy: { email: "asc" },
});

for (const user of users) {
  const roles = user.roles.map((r) => r.role.key).join(",");
  console.log(`${user.email}\tactive=${user.isActive}\troles=${roles}`);
}

await prisma.$disconnect();
