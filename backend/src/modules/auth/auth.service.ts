import { randomUUID } from "node:crypto";
import type { ChangePasswordInput, LoginInput } from "@shared/schemas/auth";
import type { SessionUser } from "@shared/types/api";
import { prisma, type Db } from "../../lib/prisma";
import { HttpError } from "../../utils/http-error";
import { recordAudit, type AuditMeta } from "../audit/audit.service";
import { AUDIT_ACTIONS, AUDIT_ENTITIES } from "../audit/audit.actions";
import { AUTH_ERRORS, LOGIN_POLICY } from "./auth.constants";
import type { IssuedTokens } from "./auth.cookies";
import { hashPassword, verifyAgainstDummy, verifyPassword } from "./password";
import { buildSessionUser } from "./session";
import { createOpaqueToken, hashRefreshToken, refreshTokenTtlMs, signAccessToken } from "./tokens";

const userAudit = (userId: string) => ({ entityType: AUDIT_ENTITIES.user, entityId: userId });

async function issueTokens(
  db: Db,
  userId: string,
  meta: AuditMeta,
  familyId: string = randomUUID(),
): Promise<IssuedTokens> {
  const refreshToken = createOpaqueToken();
  await db.refreshToken.create({
    data: {
      userId,
      familyId,
      tokenHash: hashRefreshToken(refreshToken),
      expiresAt: new Date(Date.now() + refreshTokenTtlMs()),
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
    },
  });
  return { accessToken: signAccessToken(userId), refreshToken };
}

export async function login(input: LoginInput, meta: AuditMeta) {
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  if (!user || user.deletedAt) {
    await verifyAgainstDummy(input.password);
    throw HttpError.unauthorized(AUTH_ERRORS.invalidCredentials);
  }
  if (user.lockedUntil && user.lockedUntil > new Date()) {
    throw HttpError.tooMany(AUTH_ERRORS.locked);
  }

  const valid = await verifyPassword(user.passwordHash, input.password);
  const actor = { ...meta, actorUserId: user.id };
  if (!valid) {
    const attempts = user.failedLoginCount + 1;
    const lock = attempts >= LOGIN_POLICY.maxFailedAttempts;
    await prisma.user.update({
      where: { id: user.id },
      data: {
        failedLoginCount: lock ? 0 : attempts,
        lockedUntil: lock ? new Date(Date.now() + LOGIN_POLICY.lockMinutes * 60_000) : null,
      },
    });
    const action = lock ? AUDIT_ACTIONS.authLocked : AUDIT_ACTIONS.authLoginFailed;
    await recordAudit(actor, { action, ...userAudit(user.id) });
    throw HttpError.unauthorized(AUTH_ERRORS.invalidCredentials);
  }
  if (!user.isActive) throw new HttpError(403, "ACCOUNT_INACTIVE", AUTH_ERRORS.inactive);

  return prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: user.id },
      data: { failedLoginCount: 0, lockedUntil: null, lastLoginAt: new Date() },
    });
    const tokens = await issueTokens(tx, user.id, actor);
    await recordAudit(actor, { action: AUDIT_ACTIONS.authLogin, ...userAudit(user.id) }, tx);
    const session = (await buildSessionUser(user.id, tx)) as SessionUser;
    return { tokens, session };
  });
}

/** Rotates a refresh token. A replayed (already rotated or revoked) token revokes its family. */
export async function refresh(rawToken: string | undefined, meta: AuditMeta) {
  if (!rawToken) throw HttpError.unauthorized(AUTH_ERRORS.sessionExpired);
  const stored = await prisma.refreshToken.findUnique({
    where: { tokenHash: hashRefreshToken(rawToken) },
    include: { user: true },
  });
  if (!stored || stored.expiresAt <= new Date()) {
    throw HttpError.unauthorized(AUTH_ERRORS.sessionExpired);
  }
  if (stored.revokedAt || stored.rotatedAt) {
    const isRace =
      !stored.revokedAt &&
      stored.rotatedAt &&
      Date.now() - stored.rotatedAt.getTime() < LOGIN_POLICY.refreshRaceGraceMs;
    if (isRace) throw new HttpError(401, "TOKEN_ROTATED", AUTH_ERRORS.sessionExpired);
    await revokeFamily(stored.familyId);
    await recordAudit(
      { ...meta, actorUserId: stored.userId },
      { action: AUDIT_ACTIONS.authRefreshReuse, ...userAudit(stored.userId) },
    );
    throw HttpError.unauthorized(AUTH_ERRORS.sessionExpired);
  }
  if (!stored.user.isActive || stored.user.deletedAt) {
    await revokeFamily(stored.familyId);
    throw new HttpError(403, "ACCOUNT_INACTIVE", AUTH_ERRORS.inactive);
  }

  return prisma.$transaction(async (tx) => {
    // Conditional update: only one concurrent request can win the rotation.
    const won = await tx.refreshToken.updateMany({
      where: { id: stored.id, rotatedAt: null, revokedAt: null },
      data: { rotatedAt: new Date() },
    });
    if (won.count !== 1) throw new HttpError(401, "TOKEN_ROTATED", AUTH_ERRORS.sessionExpired);
    const tokens = await issueTokens(tx, stored.userId, meta, stored.familyId);
    return { tokens };
  });
}

async function revokeFamily(familyId: string) {
  await prisma.refreshToken.updateMany({
    where: { familyId, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}

export async function logout(rawToken: string | undefined, meta: AuditMeta) {
  if (!rawToken) return;
  const stored = await prisma.refreshToken.findUnique({
    where: { tokenHash: hashRefreshToken(rawToken) },
  });
  if (!stored) return;
  await revokeFamily(stored.familyId);
  await recordAudit(
    { ...meta, actorUserId: stored.userId },
    { action: AUDIT_ACTIONS.authLogout, ...userAudit(stored.userId) },
  );
}

export async function logoutAll(userId: string, meta: AuditMeta) {
  await prisma.refreshToken.updateMany({
    where: { userId, revokedAt: null },
    data: { revokedAt: new Date() },
  });
  await recordAudit(meta, { action: AUDIT_ACTIONS.authLogoutAll, ...userAudit(userId) });
}

/** Changes the password, ends every other session and returns fresh tokens for this one. */
export async function changePassword(userId: string, input: ChangePasswordInput, meta: AuditMeta) {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  if (!(await verifyPassword(user.passwordHash, input.currentPassword))) {
    throw HttpError.validation([{ path: "currentPassword", message: "Current password is incorrect" }]);
  }
  const passwordHash = await hashPassword(input.newPassword);
  return prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: userId },
      data: { passwordHash, passwordChangedAt: new Date(), mustChangePassword: false },
    });
    await tx.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    await recordAudit(meta, { action: AUDIT_ACTIONS.authPasswordChanged, ...userAudit(userId) }, tx);
    return issueTokens(tx, userId, meta);
  });
}
