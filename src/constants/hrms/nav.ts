import { FileText, KeyRound, LayoutDashboard, LayoutGrid, Newspaper, Users } from "lucide-react";
import { PERMISSIONS } from "@shared/constants/permissions";
import type { HrmsNavItem } from "@/types/hrms";
import { HRMS_ROUTES } from "./routes";

/**
 * Sidebar navigation. An item appears only when its module is implemented and the
 * user holds one of its permissions. Later phases append items here (Employees,
 * Recruitment, Payroll, …); the API enforces the same permissions independently.
 */
export const ADMIN_NAV: readonly HrmsNavItem[] = [
  {
    label: "Overview",
    href: HRMS_ROUTES.admin.overview,
    icon: LayoutDashboard,
    anyOf: [PERMISSIONS.dashboardView],
    exact: true,
  },
  {
    label: "Employees",
    href: HRMS_ROUTES.admin.employees,
    icon: Users,
    anyOf: [PERMISSIONS.employeesRead],
  },
  {
    label: "Documents",
    href: HRMS_ROUTES.admin.documents,
    icon: FileText,
    anyOf: [PERMISSIONS.offersCreate, PERMISSIONS.payrollPublish],
  },
  {
    label: "Blog",
    href: HRMS_ROUTES.admin.blog,
    icon: Newspaper,
    anyOf: [PERMISSIONS.blogManage],
  },
];

export const EMPLOYEE_NAV: readonly HrmsNavItem[] = [
  { label: "My Dashboard", href: HRMS_ROUTES.employee.dashboard, icon: LayoutGrid, exact: true },
  { label: "Settings", href: HRMS_ROUTES.employee.settings, icon: KeyRound },
];

/** Holding any of these opens the admin console. */
export const ADMIN_CONSOLE_PERMISSIONS = [
  ...new Set(ADMIN_NAV.flatMap((item) => item.anyOf ?? [])),
] as const;
