/** "2026-03-15T00:00:00.000Z" → "15 Mar 2026" (UTC, so server and browser agree). */
export function formatBlogDate(iso: string | null | undefined): string {
  if (!iso) return "";
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(
    new Date(iso),
  );
}

export function readTimeLabel(minutes: number): string {
  return `${minutes} min read`;
}
