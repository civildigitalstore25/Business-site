import { createHmac, randomBytes, randomUUID } from "node:crypto";
import jwt from "jsonwebtoken";
import { env } from "../../config/env";
import { JWT_AUDIENCE, JWT_ISSUER } from "./auth.constants";

export interface AccessTokenClaims {
  sub: string;
  iat: number;
}

export function signAccessToken(userId: string): string {
  return jwt.sign({ typ: "access" }, env.JWT_ACCESS_SECRET, {
    algorithm: "HS256",
    subject: userId,
    issuer: JWT_ISSUER,
    audience: JWT_AUDIENCE,
    expiresIn: env.JWT_ACCESS_TTL as jwt.SignOptions["expiresIn"],
    jwtid: randomUUID(),
  });
}

/** Returns the claims, or null for any invalid/expired/tampered token. */
export function verifyAccessToken(token: string): AccessTokenClaims | null {
  try {
    const payload = jwt.verify(token, env.JWT_ACCESS_SECRET, {
      algorithms: ["HS256"],
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    });
    if (typeof payload === "string" || payload.typ !== "access" || !payload.sub || !payload.iat) {
      return null;
    }
    return { sub: payload.sub, iat: payload.iat };
  } catch {
    return null;
  }
}

export function accessTokenMaxAgeMs(): number {
  const match = /^(\d+)([smhd])$/.exec(env.JWT_ACCESS_TTL);
  if (!match) return 15 * 60_000;
  const unit = { s: 1_000, m: 60_000, h: 3_600_000, d: 86_400_000 }[match[2] as "s"];
  return Number(match[1]) * unit;
}

export function createOpaqueToken(): string {
  return randomBytes(48).toString("base64url");
}

/** Keyed hash: a leaked database cannot be used to forge or replay refresh tokens. */
export function hashRefreshToken(token: string): string {
  return createHmac("sha256", env.JWT_REFRESH_SECRET).update(token).digest("hex");
}

export function refreshTokenTtlMs(): number {
  return env.REFRESH_TOKEN_TTL_DAYS * 86_400_000;
}
