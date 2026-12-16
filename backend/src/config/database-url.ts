const DIRECT_SUPABASE_HOST = /^db\.([a-z0-9]+)\.supabase\.co$/i;
const POOLER_HOST_SUFFIX = ".pooler.supabase.com";
/** Session pooler for this project (IPv4). Copied from Supabase Connect, not composed from region. */
const DEFAULT_POOLER_HOST = "aws-1-eu-central-1.pooler.supabase.com";

/** Encodes any raw '@' inside the DB password if the user pasted an unencoded URL. */
export function normalizeDatabaseUrl(raw?: string): string | undefined {
  const trimmed = raw?.trim();
  if (!trimmed) return undefined;
  const schemeIdx = trimmed.indexOf("://");
  if (schemeIdx === -1) return trimmed;
  const rest = trimmed.slice(schemeIdx + 3);
  const slashIdx = rest.indexOf("/");
  const authority = slashIdx === -1 ? rest : rest.slice(0, slashIdx);
  const lastAt = authority.lastIndexOf("@");
  if (lastAt === -1) return trimmed;
  const userInfo = authority.slice(0, lastAt);
  const colonIdx = userInfo.indexOf(":");
  if (colonIdx === -1) return trimmed;
  const user = userInfo.slice(0, colonIdx);
  const pass = userInfo.slice(colonIdx + 1);
  if (!pass.includes("@")) return trimmed;
  const safePass = pass.replace(/@/g, "%40");
  const suffix = slashIdx === -1 ? "" : rest.slice(slashIdx);
  return `${trimmed.slice(0, schemeIdx + 3)}${user}:${safePass}@${authority.slice(lastAt + 1)}${suffix}`;
}

function poolerUsername(current: string, projectRef: string): string {
  const decoded = decodeURIComponent(current);
  if (decoded.endsWith(`.${projectRef}`)) return decoded;
  if (!decoded.includes(".")) return `${decoded}.${projectRef}`;
  return decoded;
}

function formatDatabaseUrl(url: URL, username: string): string {
  // url.password is already percent-encoded; decode first so it is not encoded twice.
  const password = url.password ? `:${encodeURIComponent(decodeURIComponent(url.password))}` : "";
  const port = url.port ? `:${url.port}` : "";
  return `${url.protocol}//${encodeURIComponent(username)}${password}@${url.hostname}${port}${url.pathname}${url.search}`;
}

function applyPooler(url: URL, projectRef: string, host: string): string {
  url.hostname = host;
  url.port = "5432";
  return formatDatabaseUrl(url, poolerUsername(url.username || "postgres", projectRef));
}

/**
 * Vercel is IPv4-only. Supabase direct hosts (`db.<ref>.supabase.co`) are IPv6-only
 * unless the IPv4 add-on is enabled, so rewrite them to the shared session pooler.
 */
export function resolveRuntimeDatabaseUrl(raw?: string): string | undefined {
  const normalized = normalizeDatabaseUrl(raw);
  if (!normalized) return undefined;

  const poolerOverride = process.env.DATABASE_POOL_URL?.trim();
  if (poolerOverride) return normalizeDatabaseUrl(poolerOverride);

  try {
    const url = new URL(normalized);
    const projectRefFromDirect = DIRECT_SUPABASE_HOST.exec(url.hostname)?.[1];
    const username = decodeURIComponent(url.username || "postgres");
    const projectRef =
      projectRefFromDirect ||
      process.env.SUPABASE_PROJECT_REF?.trim() ||
      (username.includes(".") ? username.split(".").pop() : undefined);
    const poolerHost = process.env.SUPABASE_POOLER_HOST?.trim() || DEFAULT_POOLER_HOST;

    if (url.hostname.endsWith(POOLER_HOST_SUFFIX) && projectRef) {
      return formatDatabaseUrl(url, poolerUsername(url.username || "postgres", projectRef));
    }

    if (!process.env.VERCEL || !projectRefFromDirect) return normalized;
    return applyPooler(url, projectRefFromDirect, poolerHost);
  } catch {
    return normalized;
  }
}
