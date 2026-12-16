/**
 * RBAC catalogue shared by the API (enforcement) and the web app (navigation only).
 * The API is the only place permissions are enforced; the web app uses them to hide
 * navigation that would be refused anyway.
 */

export const ROLE_KEYS = {
  superAdmin: "SUPER_ADMIN",
  hrAdmin: "HR_ADMIN",
  payrollAdmin: "PAYROLL_ADMIN",
  manager: "MANAGER",
  employee: "EMPLOYEE",
} as const;

export type RoleKey = (typeof ROLE_KEYS)[keyof typeof ROLE_KEYS];

export const PERMISSIONS = {
  dashboardView: "dashboard:view",

  employeesRead: "employees:read",
  employeesCreate: "employees:create",
  employeesUpdate: "employees:update",
  employeesDeactivate: "employees:deactivate",
  employeesReadSensitive: "employees:read_sensitive",
  employeeDocumentsManage: "employee_documents:manage",

  orgManage: "org:manage",

  recruitmentManage: "recruitment:manage",
  offersCreate: "offers:create",
  offersApprove: "offers:approve",
  offersSend: "offers:send",
  hrDocumentsManage: "hr_documents:manage",
  hrDocumentsApprove: "hr_documents:approve",

  attendanceManage: "attendance:manage",
  leaveManage: "leave:manage",
  teamManage: "team:manage",

  salaryManage: "salary:manage",
  payrollProcess: "payroll:process",
  payrollApprove: "payroll:approve",
  payrollPublish: "payroll:publish",

  expensesFinance: "expenses:finance",
  performanceManage: "performance:manage",
  assetsManage: "assets:manage",
  announcementsManage: "announcements:manage",
  blogManage: "blog:manage",

  reportsHr: "reports:hr",
  reportsPayroll: "reports:payroll",

  settingsManage: "settings:manage",
  usersManage: "users:manage",
  auditRead: "audit:read",
} as const;

export type PermissionKey = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

export const ALL_PERMISSIONS: readonly PermissionKey[] = Object.values(PERMISSIONS);

export const PERMISSION_DESCRIPTIONS: Record<PermissionKey, string> = {
  "dashboard:view": "View the organisation dashboard",
  "employees:read": "View employee directory and employment details",
  "employees:create": "Create employees",
  "employees:update": "Edit employee records",
  "employees:deactivate": "Activate, deactivate and separate employees",
  "employees:read_sensitive": "View bank, PAN and statutory identifiers",
  "employee_documents:manage": "Upload and manage employee documents",
  "org:manage": "Manage departments and designations",
  "recruitment:manage": "Manage job openings, candidates and pipeline",
  "offers:create": "Create and edit offer letters and templates",
  "offers:approve": "Approve or reject offer letters",
  "offers:send": "Issue approved offer letters",
  "hr_documents:manage": "Create HR letters and templates",
  "hr_documents:approve": "Approve HR letters",
  "attendance:manage": "Manage attendance, shifts, holidays and corrections",
  "leave:manage": "Manage leave types, policies, balances and all requests",
  "team:manage": "View and approve requests of direct reports",
  "salary:manage": "Manage salary components, structures and assignments",
  "payroll:process": "Create and calculate payroll runs",
  "payroll:approve": "Approve and finalise payroll runs",
  "payroll:publish": "Generate and publish payslips",
  "expenses:finance": "Finance approval and reimbursement of expenses",
  "performance:manage": "Manage review cycles and all performance reviews",
  "assets:manage": "Manage company assets and assignments",
  "announcements:manage": "Create and publish announcements",
  "blog:manage": "Create, edit, publish and delete website blog posts (Super Admin only)",
  "reports:hr": "View HR, attendance, leave and recruitment reports",
  "reports:payroll": "View salary and payroll reports",
  "settings:manage": "Manage company and policy settings",
  "users:manage": "Manage user accounts, roles and permissions",
  "audit:read": "View audit logs",
};

const P = PERMISSIONS;

/** Default grants created by the seed. Super Admin always receives every permission. */
export const DEFAULT_ROLE_PERMISSIONS: Record<RoleKey, readonly PermissionKey[]> = {
  SUPER_ADMIN: ALL_PERMISSIONS,
  HR_ADMIN: [
    P.dashboardView, P.employeesRead, P.employeesCreate, P.employeesUpdate,
    P.employeesDeactivate, P.employeesReadSensitive, P.employeeDocumentsManage, P.orgManage,
    P.recruitmentManage, P.offersCreate, P.offersSend, P.hrDocumentsManage,
    P.attendanceManage, P.leaveManage, P.performanceManage, P.assetsManage,
    P.announcementsManage, P.reportsHr,
  ],
  PAYROLL_ADMIN: [
    P.dashboardView, P.employeesRead, P.employeesReadSensitive, P.salaryManage,
    P.payrollProcess, P.payrollApprove, P.payrollPublish, P.expensesFinance, P.reportsPayroll,
  ],
  MANAGER: [P.teamManage, P.offersApprove, P.hrDocumentsApprove],
  EMPLOYEE: [],
};

export const ROLE_LABELS: Record<RoleKey, string> = {
  SUPER_ADMIN: "Super Admin",
  HR_ADMIN: "HR Admin",
  PAYROLL_ADMIN: "Finance / Payroll Admin",
  MANAGER: "Manager",
  EMPLOYEE: "Employee",
};
