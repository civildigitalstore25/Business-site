export function getPublicApiBaseUrl(): string {
  return process.env.NEXT_PUBLIC_API_BASE_URL ?? "";
}

/** Configurable course lead registration endpoint (e.g. /api/course-leads or external CRM URL). */
export function getCourseLeadApiEndpoint(): string {
  return (process.env.NEXT_PUBLIC_COURSE_LEAD_API_URL ?? "").trim();
}

/** HRMS API base path. Same-origin by default so HTTP-only session cookies are first-party. */
export function getHrmsApiBaseUrl(): string {
  return process.env.NEXT_PUBLIC_HRMS_API_URL ?? "/api/v1";
}
