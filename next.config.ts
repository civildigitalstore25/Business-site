import type { NextConfig } from "next";

// Optional external HRMS API origin (e.g. http://localhost:4000 in local dev or a separate API host).
// When unset (such as on a single-project Vercel deployment), Next.js serves /api/v1/* directly
// via src/app/api/v1/[[...path]]/route.ts using the same Express + Prisma backend.
const HRMS_API_ORIGIN = (process.env.HRMS_API_ORIGIN ?? "").trim().replace(/\/+$/, "");

const nextConfig: NextConfig = {
  serverExternalPackages: [
    "argon2",
    "pg",
    "@prisma/client",
    "@prisma/adapter-pg",
    "pino",
    "pino-http",
    "pino-pretty",
    "express",
    "express-rate-limit",
    "helmet",
    "jsonwebtoken",
    "cookie-parser",
    "cors",
  ],
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "cdn.jsdelivr.net", pathname: "/gh/devicons/**" },
      { protocol: "https", hostname: "cdn.simpleicons.org", pathname: "/**" },
    ],
  },
  async rewrites() {
    if (!HRMS_API_ORIGIN) return [];
    return {
      beforeFiles: [{ source: "/api/v1/:path*", destination: `${HRMS_API_ORIGIN}/api/v1/:path*` }],
    };
  },
  async headers() {
    return [
      {
        source: "/hrms/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "same-origin" },
        ],
      },
    ];
  },
};

export default nextConfig;
