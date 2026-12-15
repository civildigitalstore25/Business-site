"use client";

import { Search } from "lucide-react";
import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { DepartmentFilter } from "@/components/hrms/dashboard/DepartmentFilter";
import { SelectField } from "@/components/hrms/common/SelectField";
import { EMPLOYEES_COPY as C, EMPLOYMENT_STATUS_LABELS } from "@/lib/constants/hrms";
import type { EmployeeToolbarProps } from "@/types/hrms";

const SEARCH_DEBOUNCE_MS = 300;
const STATUS_OPTIONS = Object.entries(EMPLOYMENT_STATUS_LABELS).map(([value, label]) => ({ value, label }));

export function EmployeeToolbar({ filters, onChange }: EmployeeToolbarProps) {
  const [search, setSearch] = useState(filters.search);

  // Debounce typing so each keystroke doesn't trigger a request.
  useEffect(() => {
    if (search === filters.search) return;
    const t = setTimeout(() => onChange({ ...filters, search, page: 1 }), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [search, filters, onChange]);

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <Input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={C.searchPlaceholder}
          aria-label={C.searchLabel}
          className="h-9 bg-card pl-9"
        />
      </div>
      <DepartmentFilter
        value={filters.departmentId}
        onChange={(departmentId) => onChange({ ...filters, departmentId, page: 1 })}
      />
      <SelectField
        id="status-filter"
        label={C.statusFilter}
        className="sm:w-44 [&_label]:sr-only"
        value={filters.status ?? ""}
        noneLabel={C.allStatuses}
        options={STATUS_OPTIONS}
        onChange={(status) => onChange({ ...filters, status: status || undefined, page: 1 })}
      />
    </div>
  );
}
