import type { LucideIcon } from "lucide-react";
import type { InputHTMLAttributes, ReactNode } from "react";
import type { UseFormRegisterReturn } from "react-hook-form";
import type { PermissionKey } from "@shared/constants/permissions";
import type { DashboardOverview, NameCount, PersonEvent } from "@shared/types/api";

export type {
  ApiFailure,
  DepartmentOption,
  ApiResponse,
  ApiSuccess,
  DashboardOverview,
  EmployeeCreated,
  EmployeeDetail,
  EmployeeFormOptions,
  EmployeeListItem,
  NameCount,
  OptionItem,
  NotificationItem,
  PaginationMeta,
  PersonEvent,
  SessionEmployee,
  SessionUser,
} from "@shared/types/api";
export type { PermissionKey, RoleKey } from "@shared/constants/permissions";
export type { ChangePasswordInput, LoginInput } from "@shared/schemas/auth";
export type { CreateEmployeeInput, EmployeeInput, EmployeeListQuery } from "@shared/schemas/employee";
export type * from "./employees";

export interface HrmsNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  /** Shown when the user holds at least one of these. Omitted = always shown. */
  anyOf?: readonly PermissionKey[];
  /** Highlight only on an exact path match. */
  exact?: boolean;
}

export type HrmsArea = "admin" | "employee";

export interface HrmsShellProps {
  area: HrmsArea;
  children: ReactNode;
}

export interface SessionGuardProps {
  children: ReactNode;
  /** Require at least one of these permissions. */
  anyOf?: readonly PermissionKey[];
  /** Require a linked employee record (self-service pages). */
  requireEmployee?: boolean;
}

export interface PageHeaderProps {
  title: string;
  description?: string;
  actions?: ReactNode;
}

export interface StatCardProps {
  label: string;
  value: number | string;
  icon: LucideIcon;
  hint?: string;
}

export interface ChartCardProps {
  title: string;
  note?: string;
  rows: NameCount[];
  /** Translate raw keys (e.g. enum values) for display. */
  labels?: Record<string, string>;
  layout?: "horizontal" | "vertical";
  valueLabel: string;
}

export interface TrendChartProps {
  title: string;
  note?: string;
  rows: Array<{ month: string; count: number }>;
  valueLabel: string;
}

export interface PeopleListProps {
  title: string;
  rows: PersonEvent[];
  emptyText: string;
  showYears?: boolean;
}

export interface EmptyStateProps {
  title: string;
  body?: string;
  icon?: LucideIcon;
  action?: ReactNode;
}

export interface ErrorStateProps {
  message: string;
  onRetry?: () => void;
}

export interface InfoTileProps {
  label: string;
  value: string;
}

export interface ChildrenProps {
  children: ReactNode;
}

export interface FormFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "id"> {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  registration: UseFormRegisterReturn;
}

export interface AuthCardProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

export interface ChangePasswordFormProps {
  onDone?: () => void;
}

export interface SidebarNavProps {
  area: HrmsArea;
  onNavigate?: () => void;
}

export interface NavSectionProps {
  title: string;
  items: readonly HrmsNavItem[];
  onNavigate?: () => void;
}

export interface PanelProps {
  title: string;
  note?: string;
  className?: string;
  children: ReactNode;
}

export interface ChartTooltipProps {
  active?: boolean;
  payload?: ReadonlyArray<{ value?: unknown }>;
  label?: string | number;
  valueLabel: string;
  formatLabel?: (label: string) => string;
}

export interface DataTableSrProps {
  caption: string;
  header: [string, string];
  rows: Array<[string, number]>;
}

export interface ActivityListProps {
  rows: DashboardOverview["recentActivity"];
}

export interface RecentJoinersProps {
  rows: DashboardOverview["recentJoiners"];
}

export interface DepartmentFilterProps {
  value: string | undefined;
  onChange: (value: string | undefined) => void;
}

export interface ListRowProps {
  primary: string;
  secondary: string;
  trailing: ReactNode;
}
export type * from "./documents";
export type * from "./blog";
