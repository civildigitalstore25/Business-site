import type { ZodType, z } from "zod";
import { HttpError } from "./http-error";

/**
 * Parses untrusted input with a Zod schema and throws a 422 HttpError on failure.
 * Uses safeParse (not instanceof ZodError) so schemas from ../shared work regardless
 * of which zod copy they were built with.
 */
export function parseInput<S extends ZodType>(schema: S, input: unknown): z.infer<S> {
  const result = schema.safeParse(input);
  if (result.success) return result.data;
  throw HttpError.validation(
    result.error.issues.map((issue) => ({
      path: issue.path.map(String).join("."),
      message: issue.message,
    })),
  );
}
