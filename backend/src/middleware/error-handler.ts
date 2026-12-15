import type { NextFunction, Request, Response } from "express";
import { logger } from "../lib/logger";
import { HttpError } from "../utils/http-error";

interface PrismaKnownError {
  code: string;
  meta?: { target?: unknown };
}

function isPrismaKnownError(err: unknown): err is PrismaKnownError {
  return (
    typeof err === "object" && err !== null && "code" in err &&
    typeof (err as { code: unknown }).code === "string" &&
    /^P\d{4}$/.test((err as { code: string }).code)
  );
}

function toHttpError(err: unknown): HttpError | null {
  if (err instanceof HttpError) return err;
  if (isPrismaKnownError(err)) {
    if (err.code === "P2002") return HttpError.conflict("A record with these details already exists.");
    if (err.code === "P2025") return HttpError.notFound();
    if (err.code === "P2003") return HttpError.badRequest("A referenced record does not exist.");
  }
  // Malformed JSON body from express.json()
  if (typeof err === "object" && err !== null && (err as { type?: string }).type === "entity.parse.failed") {
    return HttpError.badRequest("Request body is not valid JSON.");
  }
  if (typeof err === "object" && err !== null && (err as { type?: string }).type === "entity.too.large") {
    return new HttpError(413, "PAYLOAD_TOO_LARGE", "Request body is too large.");
  }
  return null;
}

export function notFoundHandler(_req: Request, res: Response) {
  res.status(404).json({ success: false, error: { code: "NOT_FOUND", message: "Endpoint not found." } });
}

// Express recognises error handlers by their four parameters.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction) {
  const httpError = toHttpError(err);
  if (!httpError) {
    // Unexpected: log the full error server-side, return nothing internal to the client.
    logger.error({ err, path: req.path, method: req.method }, "Unhandled error");
    res.status(500).json({
      success: false,
      error: { code: "INTERNAL_ERROR", message: "Something went wrong. Please try again." },
    });
    return;
  }
  if (httpError.status >= 500) logger.error({ err }, httpError.message);
  res.status(httpError.status).json({
    success: false,
    error: { code: httpError.code, message: httpError.message, details: httpError.details },
  });
}
