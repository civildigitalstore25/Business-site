import { z } from "zod";
import { EMPLOYMENT_TYPES } from "./employee";

/**
 * Offer letter and payslip payloads, shared by the API (enforcement) and the web forms.
 * Number fields arrive as numbers; the forms turn an empty input into undefined.
 */

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;
const MAX_AMOUNT = 100_000_000;

const date = (message: string) => z.string().regex(ISO_DATE, message);
const amount = (message = "Enter an amount") =>
  z.number({ error: message }).min(0, "Cannot be negative").max(MAX_AMOUNT, "Amount is too large");
const optionalDate = z.union([z.literal(""), date("Use a valid date")]).optional();

export const offerLetterSchema = z
  .object({
    employeeId: z.string().uuid("Select an employee"),
    issueDate: date("Letter date is required"),
    designation: z.string().trim().min(1, "Role is required").max(120),
    department: z.string().trim().max(120).optional(),
    joiningDate: date("Joining date is required"),
    endDate: optionalDate,
    employmentType: z.enum(EMPLOYMENT_TYPES),
    workLocation: z.string().trim().min(1, "Work location is required").max(120),
    workingDays: z.string().trim().min(1, "Working days are required").max(120),
    noticePeriodDays: z.number({ error: "Enter the notice period" }).int().min(0).max(365),
    basic: amount(),
    hra: amount(),
    fixedAllowance: amount(),
    bondApplicable: z.boolean(),
    bondMonths: z.number().int().min(1, "At least 1 month").max(120).optional(),
    bondAmount: amount().optional(),
    duties: z.string().trim().min(1, "Describe the role's duties").max(2000),
    notes: z.string().trim().max(2000).optional(),
  })
  .refine((v) => !v.bondApplicable || v.bondMonths !== undefined, {
    path: ["bondMonths"],
    message: "Enter the bond period",
  })
  .refine((v) => !v.endDate || v.endDate >= v.joiningDate, {
    path: ["endDate"],
    message: "End date must be after the joining date",
  });

export type OfferLetterInput = z.infer<typeof offerLetterSchema>;

export const payslipSchema = z.object({
  employeeId: z.string().uuid("Select an employee"),
  /** Pay period as YYYY-MM. */
  month: z.string().regex(MONTH, "Select the pay month"),
  payDate: date("Pay date is required"),
  lopDays: z.number({ error: "Enter LOP days (0 if none)" }).min(0).max(31).multipleOf(0.5, "Use whole or half days"),
  /** Full-month rates; the API pro-rates them for LOP days. */
  basic: amount(),
  hra: amount(),
  fixedAllowance: amount(),
  professionalTax: amount(),
  otherDeductions: amount(),
});

export type PayslipInput = z.infer<typeof payslipSchema>;

export const DOCUMENT_KINDS = ["OFFER_LETTER", "PAYSLIP"] as const;
export type DocumentKind = (typeof DOCUMENT_KINDS)[number];

export const documentListQuerySchema = z.object({
  employeeId: z.string().uuid().optional(),
  kind: z.enum(DOCUMENT_KINDS).optional(),
});

export type DocumentListQuery = z.infer<typeof documentListQuerySchema>;
