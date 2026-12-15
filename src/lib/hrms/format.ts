import { DATE_FORMATS, HRMS_LOCALE } from "@/lib/constants/hrms";

type DateFormat = keyof typeof DATE_FORMATS;

/** Formats YYYY-MM-DD (calendar dates) without shifting the day across time zones. */
export function formatDate(value: string | null | undefined, format: DateFormat = "medium"): string {
  if (!value) return "—";
  const date = value.length === 10 ? new Date(`${value}T00:00:00Z`) : new Date(value);
  const timeZone = value.length === 10 ? "UTC" : undefined;
  return new Intl.DateTimeFormat(HRMS_LOCALE, { ...DATE_FORMATS[format], timeZone }).format(date);
}

/** "2026-03" → "Mar 26" */
export function formatMonth(month: string): string {
  return formatDate(`${month}-01`, "monthYear");
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat(HRMS_LOCALE).format(value);
}

const INR = new Intl.NumberFormat(HRMS_LOCALE, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** 120000 → "₹1,20,000.00"; spaced → "₹ 1,20,000.00" (offer letter style). */
export function formatInr(value: number, spaced = false): string {
  return `₹${spaced ? " " : ""}${INR.format(value)}`;
}

const utc = (iso: string) => new Date(`${iso}T00:00:00Z`);

/** "2025-11-01" → "1 Nov 2025" */
export function formatLetterDate(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(utc(iso));
}

/** "2025-11-01" → "01/11/2025" */
export function formatSlashDate(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "UTC" }).format(utc(iso));
}

/** "2025-11" → "November 2025" */
export function formatLongMonth(month: string): string {
  return new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" }).format(utc(`${month}-01`));
}

/** Today in the browser's zone as YYYY-MM-DD. */
export function todayIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** Last calendar day of a YYYY-MM month as YYYY-MM-DD. */
export function lastDayOfMonth(month: string): string {
  const [y, m] = month.split("-").map(Number) as [number, number];
  return `${month}-${String(new Date(Date.UTC(y, m, 0)).getUTCDate()).padStart(2, "0")}`;
}

export function daysInMonth(month: string): number {
  const [y, m] = month.split("-").map(Number) as [number, number];
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}
