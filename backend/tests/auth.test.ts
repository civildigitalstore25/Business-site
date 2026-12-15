import request from "supertest";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { prisma } from "../src/lib/prisma";
import { API, app, createTestUser, readCookie, refreshWith, resetDatabase, signIn, TEST_PASSWORD } from "./helpers";

const EMAIL = "alice@example.test";

beforeEach(async () => {
  await resetDatabase();
  await createTestUser({ email: EMAIL, roles: ["EMPLOYEE"], withEmployee: true });
});
afterAll(() => prisma.$disconnect());

describe("login", () => {
  it("sets HTTP-only session cookies and returns the session", async () => {
    const { response } = await signIn(EMAIL);
    expect(response.body.data.email).toBe(EMAIL);
    expect(response.body.data.employee.employeeCode).toMatch(/^TM-GEN-\d{3}$/);
    const cookies = (response.headers["set-cookie"] as unknown as string[]).join("\n");
    expect(cookies).toMatch(/hrms_at=[^;]+;.*HttpOnly/);
    expect(cookies).toMatch(/hrms_rt=[^;]+;.*HttpOnly/);
    expect(cookies).toMatch(/SameSite=Strict/);
  });

  it("returns the same generic error for a wrong password and an unknown email", async () => {
    const wrong = await request(app).post(`${API}/auth/login`).send({ email: EMAIL, password: "nope" });
    const unknown = await request(app).post(`${API}/auth/login`).send({ email: "x@example.test", password: "nope" });
    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(wrong.body.error.message).toBe(unknown.body.error.message);
  });

  it("locks the account after repeated failures, even for the right password", async () => {
    for (let i = 0; i < 5; i++) {
      await request(app).post(`${API}/auth/login`).send({ email: EMAIL, password: "wrong" });
    }
    const res = await request(app).post(`${API}/auth/login`).send({ email: EMAIL, password: TEST_PASSWORD });
    expect(res.status).toBe(429);
  });

  it("refuses inactive accounts", async () => {
    await prisma.user.update({ where: { email: EMAIL }, data: { isActive: false } });
    const res = await request(app).post(`${API}/auth/login`).send({ email: EMAIL, password: TEST_PASSWORD });
    expect(res.status).toBe(403);
  });

  it("validates input", async () => {
    const res = await request(app).post(`${API}/auth/login`).send({ email: "not-an-email" });
    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
  });
});

describe("session", () => {
  it("rejects /me without a token and with a tampered token", async () => {
    expect((await request(app).get(`${API}/auth/me`)).status).toBe(401);
    const forged = await request(app).get(`${API}/auth/me`).set("Authorization", "Bearer eyJhbGciOiJub25lIn0.e30.");
    expect(forged.status).toBe(401);
  });

  it("requires the CSRF header for cookie-authenticated writes", async () => {
    const { agent, csrf } = await signIn(EMAIL);
    expect((await agent.post(`${API}/auth/refresh`)).status).toBe(403);
    expect((await agent.post(`${API}/auth/refresh`).set("x-csrf-token", csrf)).status).toBe(204);
  });

  it("detects reuse of a rotated refresh token and revokes the session family", async () => {
    const { response } = await signIn(EMAIL);
    const oldToken = readCookie(response, "hrms_rt") as string;
    const first = await refreshWith(oldToken);
    expect(first.status).toBe(204);
    const newToken = readCookie(first, "hrms_rt") as string;

    // Move the rotation outside the concurrent-tab grace window, then replay the old token.
    await prisma.refreshToken.updateMany({ where: { rotatedAt: { not: null } }, data: { rotatedAt: new Date(Date.now() - 60_000) } });
    const replay = await refreshWith(oldToken);
    expect(replay.status).toBe(401);
    const afterTheft = await refreshWith(newToken);
    expect(afterTheft.status).toBe(401);
  });

  it("logout revokes the refresh token", async () => {
    const { agent, csrf, response } = await signIn(EMAIL);
    const token = readCookie(response, "hrms_rt") as string;
    expect((await agent.post(`${API}/auth/logout`).set("x-csrf-token", csrf)).status).toBe(204);
    const res = await refreshWith(token);
    expect(res.status).toBe(401);
  });
});

describe("change password", () => {
  const body = { currentPassword: TEST_PASSWORD, newPassword: "Another-Pass-456", confirmPassword: "Another-Pass-456" };

  it("rejects a wrong current password", async () => {
    const { agent, csrf } = await signIn(EMAIL);
    const res = await agent.post(`${API}/auth/change-password`).set("x-csrf-token", csrf).send({ ...body, currentPassword: "bad" });
    expect(res.status).toBe(422);
  });

  it("changes the password and ends other sessions", async () => {
    const other = await signIn(EMAIL);
    const otherRefresh = readCookie(other.response, "hrms_rt") as string;
    const { agent, csrf } = await signIn(EMAIL);
    expect((await agent.post(`${API}/auth/change-password`).set("x-csrf-token", csrf).send(body)).status).toBe(204);

    expect((await refreshWith(otherRefresh)).status).toBe(401);
    await expect(signIn(EMAIL)).rejects.toThrow();
    await expect(signIn(EMAIL, body.newPassword)).resolves.toBeTruthy();
    expect((await agent.get(`${API}/auth/me`)).status).toBe(200);
  });

  it("blocks other endpoints until a temporary password is changed", async () => {
    await createTestUser({ email: "temp@example.test", roles: ["HR_ADMIN"], mustChangePassword: true });
    const { agent } = await signIn("temp@example.test");
    expect((await agent.get(`${API}/auth/me`)).status).toBe(200);
    const res = await agent.get(`${API}/dashboard/overview`);
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe("PASSWORD_CHANGE_REQUIRED");
  });
});
