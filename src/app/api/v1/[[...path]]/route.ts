import type { Express } from "express";
import { handleExpressRequest } from "@/lib/hrms/express-adapter";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const globalForHrms = globalThis as typeof globalThis & {
  __hrmsAppPromise?: Promise<Express>;
};

async function getHrmsApp(): Promise<Express> {
  if (!globalForHrms.__hrmsAppPromise) {
    globalForHrms.__hrmsAppPromise = import("../../../../../backend/src/app")
      .then((mod) => mod.createApp())
      .catch((err) => {
        globalForHrms.__hrmsAppPromise = undefined;
        throw err;
      });
  }
  return globalForHrms.__hrmsAppPromise;
}

async function handler(request: Request): Promise<Response> {
  try {
    const app = await getHrmsApp();
    return await handleExpressRequest(app, request);
  } catch (err) {
    console.error("HRMS API invocation error:", err);
    const detail = err instanceof Error ? err.message : "";
    const isEnvConfigError = detail.startsWith("Invalid environment configuration:");
    return Response.json(
      {
        success: false,
        error: {
          code: "INTERNAL_ERROR",
          message: isEnvConfigError
            ? detail
            : "HRMS service failed to start. Check server environment variables.",
        },
      },
      { status: 500 }
    );
  }
}

export const GET = handler;
export const POST = handler;
export const PUT = handler;
export const PATCH = handler;
export const DELETE = handler;
export const OPTIONS = handler;
export const HEAD = handler;
