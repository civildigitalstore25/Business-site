import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "../src/lib/prisma";
import { notify } from "../src/modules/notifications/notifications.service";
import { API, createTestUser, resetDatabase, signIn } from "./helpers";

let bobNotificationId: string;

beforeAll(async () => {
  await resetDatabase();
  const alice = await createTestUser({ email: "alice@example.test", roles: ["EMPLOYEE"] });
  const bob = await createTestUser({ email: "bob@example.test", roles: ["EMPLOYEE"] });
  await notify([
    { userId: alice.user.id, type: "test", title: "For Alice" },
    { userId: bob.user.id, type: "test", title: "For Bob" },
  ]);
  const n = await prisma.notification.findFirstOrThrow({ where: { userId: bob.user.id } });
  bobNotificationId = n.id;
});
afterAll(() => prisma.$disconnect());

describe("notification isolation", () => {
  it("lists only the signed-in user's notifications", async () => {
    const { agent } = await signIn("alice@example.test");
    const res = await agent.get(`${API}/notifications`);
    expect(res.status).toBe(200);
    expect(res.body.data.items.map((i: { title: string }) => i.title)).toEqual(["For Alice"]);
    expect(res.body.data.unread).toBe(1);
    expect(res.body.meta.total).toBe(1);
  });

  it("cannot mark another user's notification as read by guessing its id", async () => {
    const { agent, csrf } = await signIn("alice@example.test");
    const res = await agent.post(`${API}/notifications/${bobNotificationId}/read`).set("x-csrf-token", csrf);
    expect(res.status).toBe(404);
    const n = await prisma.notification.findUniqueOrThrow({ where: { id: bobNotificationId } });
    expect(n.readAt).toBeNull();
  });
});
