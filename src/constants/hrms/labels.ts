import { ROLE_LABELS } from "@shared/constants/permissions";

export { ROLE_LABELS };

export const EMPLOYMENT_STATUS_LABELS: Record<string, string> = {
  PROBATION: "Probation",
  ACTIVE: "Active",
  NOTICE_PERIOD: "Notice period",
  SUSPENDED: "Suspended",
  INACTIVE: "Inactive",
  SEPARATED: "Separated",
};

export const EMPLOYMENT_TYPE_LABELS: Record<string, string> = {
  FULL_TIME: "Full-time",
  PART_TIME: "Part-time",
  CONTRACT: "Contract",
  INTERN: "Intern",
  CONSULTANT: "Consultant",
};

export const GENDER_LABELS: Record<string, string> = {
  MALE: "Male",
  FEMALE: "Female",
  OTHER: "Other",
  UNDISCLOSED: "Prefer not to say",
};

export const WORK_ARRANGEMENT_LABELS: Record<string, string> = {
  OFFICE: "Office",
  REMOTE: "Remote",
  HYBRID: "Hybrid",
};

/** Human-readable audit actions for the activity feed; unknown actions fall back to the raw key. */
export const AUDIT_ACTION_LABELS: Record<string, string> = {
  "user.super_admin_provisioned": "Super Admin provisioned",
  "employee.created": "Employee created",
  "employee.updated": "Employee updated",
  "employee.deleted": "Employee removed",
  "offer_letter.created": "Offer letter generated",
  "offer_letter.updated": "Offer letter updated",
  "offer_letter.restored": "Offer letter restored",
  "offer_letter.deleted": "Offer letter deleted",
  "payslip.generated": "Payslip generated",
  "payslip.deleted": "Payslip deleted",
};

export function labelFor(map: Record<string, string>, key: string): string {
  return map[key] ?? key;
}

export const HRMS_LOCALE = "en-IN";

export const DATE_FORMATS = {
  short: { day: "numeric", month: "short" },
  medium: { day: "numeric", month: "short", year: "numeric" },
  monthYear: { month: "short", year: "2-digit" },
  dateTime: { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" },
} as const satisfies Record<string, Intl.DateTimeFormatOptions>;
