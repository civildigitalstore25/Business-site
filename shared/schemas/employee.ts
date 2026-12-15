import { z } from "zod";

/**
 * Employee create/edit payload, shared by the API (enforcement) and the web form.
 * Optional text and id fields accept "" from the form; the API stores "" as null.
 */

export const GENDERS = ["MALE", "FEMALE", "OTHER", "UNDISCLOSED"] as const;
export const EMPLOYMENT_TYPES = ["FULL_TIME", "PART_TIME", "CONTRACT", "INTERN", "CONSULTANT"] as const;
export const EMPLOYMENT_STATUSES = [
  "PROBATION",
  "ACTIVE",
  "NOTICE_PERIOD",
  "SUSPENDED",
  "INACTIVE",
  "SEPARATED",
] as const;
export const WORK_ARRANGEMENTS = ["OFFICE", "REMOTE", "HYBRID"] as const;

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const PHONE = /^[+\d][\d\s-]{6,19}$/;

const optionalText = (max: number) => z.string().trim().max(max).optional();
const optionalId = z.union([z.literal(""), z.string().uuid("Select a valid option")]).optional();
const optionalDate = z.union([z.literal(""), z.string().regex(ISO_DATE, "Use a valid date")]).optional();
const optionalEmail = z.union([z.literal(""), z.string().trim().toLowerCase().email("Enter a valid email address")]).optional();

export const employeeInputSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required").max(80),
  lastName: z.string().trim().min(1, "Last name is required").max(80),
  companyEmail: optionalEmail,
  personalEmail: optionalEmail,
  mobile: z.union([z.literal(""), z.string().trim().regex(PHONE, "Enter a valid phone number")]).optional(),
  gender: z.union([z.literal(""), z.enum(GENDERS)]).optional(),
  dateOfBirth: optionalDate,
  departmentId: optionalId,
  designationId: optionalId,
  reportingManagerId: optionalId,
  employmentType: z.enum(EMPLOYMENT_TYPES),
  status: z.enum(EMPLOYMENT_STATUSES),
  workArrangement: z.enum(WORK_ARRANGEMENTS),
  joiningDate: z.string().regex(ISO_DATE, "Joining date is required"),
  workLocation: optionalText(120),
});

export type EmployeeInput = z.infer<typeof employeeInputSchema>;

/** Create also lets the admin give the employee an HRMS login (company email required). */
export const createEmployeeSchema = employeeInputSchema
  .extend({ createLogin: z.boolean().optional() })
  .refine((v) => !v.createLogin || !!v.companyEmail, {
    path: ["companyEmail"],
    message: "Company email is required to create a login",
  });

export type CreateEmployeeInput = z.infer<typeof createEmployeeSchema>;

export const updateEmployeeSchema = employeeInputSchema.partial();

export type UpdateEmployeeInput = z.infer<typeof updateEmployeeSchema>;

export const EMPLOYEE_PAGE_SIZE = 20;

export const employeeListQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  departmentId: z.string().uuid().optional(),
  status: z.enum(EMPLOYMENT_STATUSES).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(EMPLOYEE_PAGE_SIZE),
});

export type EmployeeListQuery = z.infer<typeof employeeListQuerySchema>;
