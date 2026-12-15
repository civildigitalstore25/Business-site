import type { Control, FieldErrors, UseFormRegister } from "react-hook-form";
import type { CreateEmployeeInput } from "@shared/schemas/employee";
import type { EmployeeCreated, EmployeeFormOptions, EmployeeListItem } from "@shared/types/api";

export interface EmployeeFilters {
  search: string;
  departmentId?: string;
  status?: string;
  page: number;
}

export interface EmployeeToolbarProps {
  filters: EmployeeFilters;
  onChange: (next: EmployeeFilters) => void;
}

export interface EmployeeTableProps {
  rows: EmployeeListItem[];
  canEdit: boolean;
  canDelete: boolean;
  canOfferLetter: boolean;
  canPayslip: boolean;
  onEdit: (row: EmployeeListItem) => void;
  onDelete: (row: EmployeeListItem) => void;
  onOfferLetter: (row: EmployeeListItem) => void;
  onPayslip: (row: EmployeeListItem) => void;
}

export interface PaginationBarProps {
  page: number;
  totalPages: number;
  total: number;
  onPage: (page: number) => void;
}

export interface EmployeeFormDialogProps {
  open: boolean;
  /** null = create a new employee. */
  employeeId: string | null;
  onOpenChange: (open: boolean) => void;
  onCreated: (result: EmployeeCreated) => void;
}

export interface EmployeeFormBodyProps {
  employeeId: string | null;
  defaults: CreateEmployeeInput;
  onClose: () => void;
  onCreated: (result: EmployeeCreated) => void;
}

export interface EmployeeFormFieldsProps {
  isCreate: boolean;
  register: UseFormRegister<CreateEmployeeInput>;
  control: Control<CreateEmployeeInput>;
  errors: FieldErrors<CreateEmployeeInput>;
  options: EmployeeFormOptions | undefined;
}

export interface DeleteEmployeeDialogProps {
  employee: EmployeeListItem | null;
  onOpenChange: (open: boolean) => void;
}

export interface LoginCreatedDialogProps {
  login: EmployeeCreated["login"];
  onOpenChange: (open: boolean) => void;
}

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly SelectOption[];
  /** Adds a "None" option mapped to "". */
  noneLabel?: string;
  error?: string;
  disabled?: boolean;
  className?: string;
}

export interface StatusBadgeProps {
  status: string;
}
