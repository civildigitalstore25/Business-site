export interface ErrorDetail {
  path: string;
  message: string;
}

/** An error whose message is safe to show to the client. */
export class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly details?: ErrorDetail[],
  ) {
    super(message);
    this.name = "HttpError";
  }

  static badRequest(message: string, details?: ErrorDetail[]) {
    return new HttpError(400, "BAD_REQUEST", message, details);
  }
  static validation(details: ErrorDetail[]) {
    return new HttpError(422, "VALIDATION_ERROR", "Some fields are invalid.", details);
  }
  static unauthorized(message = "Authentication required.") {
    return new HttpError(401, "UNAUTHORIZED", message);
  }
  static forbidden(message = "You do not have permission to perform this action.") {
    return new HttpError(403, "FORBIDDEN", message);
  }
  /** Also used where revealing existence would leak data (prevents IDOR probing). */
  static notFound(message = "Resource not found.") {
    return new HttpError(404, "NOT_FOUND", message);
  }
  static conflict(message: string) {
    return new HttpError(409, "CONFLICT", message);
  }
  static tooMany(message: string) {
    return new HttpError(429, "TOO_MANY_REQUESTS", message);
  }
}
