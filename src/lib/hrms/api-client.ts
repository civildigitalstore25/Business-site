import { getHrmsApiBaseUrl } from "@/lib/env";
import { HRMS_API, HRMS_COPY, HRMS_CSRF } from "@/constants/hrms";
import type { ApiResponse, PaginationMeta } from "@/types/hrms";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly details?: Array<{ path: string; message: string }>,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type Query = Record<string, string | number | boolean | undefined | null>;

interface RequestOptions {
  query?: Query;
  body?: unknown;
  /** Sent as-is with its own Content-Type (file uploads). */
  file?: Blob;
  /** Internal: do not attempt a token refresh on 401. */
  skipRefresh?: boolean;
}

const SAFE_METHODS = new Set(["GET", "HEAD"]);
/** 401 codes that mean "access token expired": worth one refresh attempt. */
const REFRESHABLE = new Set(["TOKEN_INVALID", "TOKEN_MISSING"]);

function readCsrfToken(): string | undefined {
  if (typeof document === "undefined") return undefined;
  const prefix = `${HRMS_CSRF.cookie}=`;
  return document.cookie.split("; ").find((c) => c.startsWith(prefix))?.slice(prefix.length);
}

function buildUrl(path: string, query?: Query): string {
  const url = `${getHrmsApiBaseUrl()}${path}`;
  if (!query) return url;
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== "") params.set(key, String(value));
  }
  const qs = params.toString();
  return qs ? `${url}?${qs}` : url;
}

let refreshInFlight: Promise<boolean> | null = null;

/** One shared refresh for all requests that hit an expired access token at once. */
function refreshSession(): Promise<boolean> {
  refreshInFlight ??= send("POST", HRMS_API.auth.refresh, { skipRefresh: true })
    .then(() => true)
    // Another tab rotated the token first; its new cookies are already ours.
    .catch((err: unknown) => err instanceof ApiError && err.code === "TOKEN_ROTATED")
    .finally(() => {
      refreshInFlight = null;
    });
  return refreshInFlight;
}

async function send<T>(method: string, path: string, opts: RequestOptions = {}) {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (opts.body !== undefined) headers["Content-Type"] = "application/json";
  if (opts.file) headers["Content-Type"] = opts.file.type || "application/octet-stream";
  if (!SAFE_METHODS.has(method)) {
    const csrf = readCsrfToken();
    if (csrf) headers[HRMS_CSRF.header] = csrf;
  }

  let response: Response;
  try {
    response = await fetch(buildUrl(path, opts.query), {
      method,
      headers,
      credentials: "same-origin",
      cache: "no-store",
      body: opts.file ?? (opts.body === undefined ? undefined : JSON.stringify(opts.body)),
    });
  } catch {
    throw new ApiError(0, "NETWORK_ERROR", HRMS_COPY.errors.network);
  }

  if (response.status === 204) return { data: undefined as T, meta: undefined };
  const payload = (await response.json().catch(() => null)) as ApiResponse<T> | null;

  if (!payload) throw new ApiError(response.status, "BAD_RESPONSE", HRMS_COPY.errors.generic);
  if (!payload.success) {
    const { code, message, details } = payload.error;
    if (response.status === 401 && !opts.skipRefresh && REFRESHABLE.has(code) && (await refreshSession())) {
      return send<T>(method, path, { ...opts, skipRefresh: true });
    }
    throw new ApiError(response.status, code, message, details);
  }
  return { data: payload.data, meta: payload.meta as PaginationMeta | undefined };
}

export const api = {
  get: async <T>(path: string, query?: Query) => (await send<T>("GET", path, { query })).data,
  getPage: <T>(path: string, query?: Query) => send<T>("GET", path, { query }),
  post: async <T>(path: string, body?: unknown) => (await send<T>("POST", path, { body })).data,
  patch: async <T>(path: string, body?: unknown) => (await send<T>("PATCH", path, { body })).data,
  put: async <T>(path: string, body?: unknown) => (await send<T>("PUT", path, { body })).data,
  delete: async <T>(path: string) => (await send<T>("DELETE", path)).data,
  upload: async <T>(path: string, file: Blob) => (await send<T>("POST", path, { file })).data,
};

export function errorMessage(err: unknown): string {
  return err instanceof ApiError || err instanceof Error ? err.message : HRMS_COPY.errors.generic;
}
