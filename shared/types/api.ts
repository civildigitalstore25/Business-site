import type { PermissionKey, RoleKey } from "../constants/permissions";

/** Every API response uses one of these two envelopes. */
export interface ApiSuccess<T> {
  success: true;
  data: T;
  meta?: PaginationMeta;
}

export interface ApiFailure {
  success: false;
  error: {
    code: string;
    message: string;
    details?: Array<{ path: string; message: string }>;
  };
}

export type ApiResponse<T> = ApiSuccess<T> | ApiFailure;

export interface PaginationMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface SessionEmployee {
  id: string;
  employeeCode: string;
  firstName: string;
  lastName: string;
  designation: string | null;
  department: string | null;
  joiningDate: string;
  photoUrl: string | null;
}

/** Returned by POST /auth/login and GET /auth/me. */
export interface SessionUser {
  id: string;
  email: string;
  roles: RoleKey[];
  permissions: PermissionKey[];
  mustChangePassword: boolean;
  employee: SessionEmployee | null;
}

export interface NameCount {
  name: string;
  count: number;
}

export interface PersonEvent {
  employeeId: string;
  employeeCode: string;
  name: string;
  department: string | null;
  date: string;
  /** Years of service, for work anniversaries. */
  years?: number;
}

export interface DashboardOverview {
  generatedAt: string;
  headcount: {
    total: number;
    active: number;
    inactive: number;
    newJoinersThisMonth: number;
  };
  byDepartment: NameCount[];
  byStatus: NameCount[];
  byEmploymentType: NameCount[];
  joiningTrend: Array<{ month: string; count: number }>;
  upcomingBirthdays: PersonEvent[];
  upcomingAnniversaries: PersonEvent[];
  recentJoiners: Array<PersonEvent & { designation: string | null }>;
  recentActivity: Array<{
    id: string;
    action: string;
    entityType: string;
    actor: string | null;
    createdAt: string;
  }>;
}

export interface NotificationItem {
  id: string;
  type: string;
  title: string;
  body: string | null;
  link: string | null;
  readAt: string | null;
  createdAt: string;
}

export interface DepartmentOption {
  id: string;
  name: string;
  code: string;
  parentId: string | null;
}

/** Row in GET /employees. */
export interface EmployeeListItem {
  id: string;
  employeeCode: string;
  firstName: string;
  lastName: string;
  companyEmail: string | null;
  mobile: string | null;
  department: string | null;
  designation: string | null;
  status: string;
  employmentType: string;
  joiningDate: string;
  hasLogin: boolean;
}

/** GET /employees/:id: every field the edit form needs. */
export interface EmployeeDetail {
  id: string;
  employeeCode: string;
  firstName: string;
  lastName: string;
  companyEmail: string | null;
  personalEmail: string | null;
  mobile: string | null;
  gender: string | null;
  dateOfBirth: string | null;
  departmentId: string | null;
  designationId: string | null;
  reportingManagerId: string | null;
  employmentType: string;
  status: string;
  workArrangement: string;
  joiningDate: string;
  workLocation: string | null;
  hasLogin: boolean;
}

export interface OptionItem {
  id: string;
  label: string;
}

/** GET /employees/form-options: choices for the employee form selects. */
export interface EmployeeFormOptions {
  departments: OptionItem[];
  designations: Array<OptionItem & { departmentId: string | null }>;
  managers: OptionItem[];
}

/** POST /employees. tempPassword is present only when a login was created, and shown once. */
export interface EmployeeCreated {
  employee: EmployeeDetail;
  login: { email: string; tempPassword: string } | null;
}

/** Company identity printed on generated documents. */
export interface CompanyLetterhead {
  companyName: string;
  brandName: string;
  brandSuffix: string | null;
  servicesLine: string | null;
  /** e.g. "Thanjavur, Tamil Nadu, India" */
  address: string | null;
  /** e.g. "Thanjavur, Tamil Nadu" (footer) */
  location: string | null;
  website: string | null;
  email: string | null;
  phone: string | null;
  signatoryName: string;
  signatoryDesignation: string | null;
  documentFooter: string | null;
}

export interface DocumentEmployee {
  id: string;
  employeeCode: string;
  firstName: string;
  fullName: string;
  joiningDate: string;
}

/** GET /documents/offer-letters/:id */
export interface OfferLetterDocument {
  id: string;
  issueDate: string;
  designation: string;
  department: string | null;
  joiningDate: string;
  endDate: string | null;
  employmentType: string;
  workLocation: string;
  workingDays: string;
  noticePeriodDays: number;
  basic: number;
  hra: number;
  fixedAllowance: number;
  monthlyTotal: number;
  annualTotal: number;
  bondApplicable: boolean;
  bondMonths: number | null;
  bondAmount: number | null;
  duties: string;
  notes: string | null;
  employee: DocumentEmployee;
  company: CompanyLetterhead;
}

export interface PayslipLine {
  label: string;
  amount: number;
  /** Total for the financial year up to and including this month. */
  ytd: number;
}

/** GET /documents/payslips/:id */
export interface PayslipDocument {
  id: string;
  /** YYYY-MM */
  month: string;
  payDate: string;
  designation: string;
  daysInMonth: number;
  paidDays: number;
  lopDays: number;
  earnings: PayslipLine[];
  deductions: PayslipLine[];
  grossEarnings: number;
  grossYtd: number;
  totalDeductions: number;
  netPay: number;
  employee: DocumentEmployee;
  company: CompanyLetterhead;
}

/** GET /documents: offer letters and payslips, newest first. */
export interface DocumentListItem {
  id: string;
  kind: "OFFER_LETTER" | "PAYSLIP";
  employeeId: string;
  employeeName: string;
  employeeCode: string;
  /** Role for an offer letter, YYYY-MM for a payslip. */
  subject: string;
  /** Monthly salary for an offer letter, net pay for a payslip. */
  amount: number;
  date: string;
  createdAt: string;
}

/** GET /documents/salary/:employeeId: monthly rates from the latest offer letter. */
export interface SalaryRates {
  designation: string;
  basic: number;
  hra: number;
  fixedAllowance: number;
}

/** POST /documents/offer-letters and /documents/payslips */
export interface DocumentCreated {
  id: string;
  /** Payslips only: true when an existing payslip for that month was replaced. */
  replaced?: boolean;
}

// ───────────────────────────── Blog ─────────────────────────────

/** A published post as the public website lists it. */
export interface BlogPostSummary {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string | null;
  tags: string[];
  featuredImageUrl: string | null;
  authorName: string | null;
  publishedAt: string | null;
  updatedAt: string;
  readMinutes: number;
}

/** Full post: public detail page and admin preview. */
export interface BlogPostDetail extends BlogPostSummary {
  content: string;
  seoTitle: string | null;
  seoDescription: string | null;
  status: "DRAFT" | "PUBLISHED" | "UNPUBLISHED";
  createdAt: string;
}

/** Admin edit form data. */
export interface BlogPostAdmin extends BlogPostDetail {
  featuredImageId: string | null;
}

export interface BlogImageUploaded {
  id: string;
  url: string;
}
