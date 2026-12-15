import type { OfferLetterDocument, PayslipDocument } from "@/types/hrms";

const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "Software Development Engineer 1 (SDE1)" → "SDE1"; otherwise the role itself. */
function shortRole(role: string): string {
  return /\(([^)]+)\)/.exec(role)?.[1] ?? role;
}

/** Joins parts into a safe file name: Offer_Letter_SDE1_Vidhya_Sagar */
function fileName(parts: string[]): string {
  return parts
    .join(" ")
    .replace(/[^A-Za-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

export function offerLetterFileName(l: OfferLetterDocument): string {
  return fileName(["Offer Letter", shortRole(l.designation), l.employee.fullName]);
}

export function payslipFileName(p: PayslipDocument): string {
  const [year, month] = p.month.split("-");
  const mon = MONTH_SHORT[Number(month) - 1] ?? month ?? "";
  return fileName(["Payslip", shortRole(p.designation), mon, year ?? "", p.employee.fullName]);
}
