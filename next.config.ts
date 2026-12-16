import type { NextConfig } from "next";

// Optional external HRMS API origin (e.g. http://localhost:4000 in local dev or a separate API host).
// When unset (such as on a single-project Vercel deployment), Next.js serves /api/v1/* directly
// via src/app/api/v1/[[...path]]/route.ts using the same Express + Prisma backend.
const HRMS_API_ORIGIN_RAW = (process.env.HRMS_API_ORIGIN ?? "").trim().replace(/\/+$/, "");
// A copied local origin would send live /api/v1 traffic to a machine that is not on Vercel.
const HRMS_API_ORIGIN =
  process.env.VERCEL && /localhost|127\.0\.0\.1/i.test(HRMS_API_ORIGIN_RAW) ? "" : HRMS_API_ORIGIN_RAW;

const HRMS_EXTERNAL_PACKAGES = [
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
  "decimal.js",
  "zod",
];

function isExternalPackageRequest(request: string): boolean {
  return HRMS_EXTERNAL_PACKAGES.some(
    (pkg) => request === pkg || request.startsWith(`${pkg}/`)
  );
}

const nextConfig: NextConfig = {
  serverExternalPackages: HRMS_EXTERNAL_PACKAGES,
  outputFileTracingIncludes: {
    "/api/v1/**": [
      "./node_modules/argon2/**",
      "./node_modules/node-gyp-build/**",
      "./node_modules/@prisma/**",
      "./node_modules/pg/**",
    ],
  },
  webpack(config, { isServer }) {
    if (isServer) {
      const existingExternals = Array.isArray(config.externals)
        ? config.externals
        : config.externals
          ? [config.externals]
          : [];
      config.externals = [
        ({ request }: { request?: string }, callback: (err?: Error | null, result?: string) => void) => {
          if (request && isExternalPackageRequest(request)) {
            // ES modules (e.g. Prisma 7's query_compiler_*.mjs) must stay a real import();
            // "commonjs" turns them into require(), which fails with ERR_REQUIRE_ESM on Vercel.
            const type = request.endsWith(".mjs") ? "import" : "commonjs";
            return callback(null, `${type} ${request}`);
          }
          return callback();
        },
        ...existingExternals,
      ];
    }
    return config;
  },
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
