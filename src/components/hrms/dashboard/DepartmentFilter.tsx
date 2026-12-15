"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useDepartments } from "@/hooks/hrms/useDashboard";
import { HRMS_COPY } from "@/lib/constants/hrms";
import type { DepartmentFilterProps } from "@/types/hrms";

const ALL = "all";

export function DepartmentFilter({ value, onChange }: DepartmentFilterProps) {
  const { data: departments = [], isPending } = useDepartments();
  const items = [
    { value: ALL, label: HRMS_COPY.dashboard.allDepartments },
    ...departments.map((d) => ({ value: d.id, label: d.name })),
  ];

  return (
    <Select
      items={items}
      value={value ?? ALL}
      onValueChange={(next) => onChange(!next || next === ALL ? undefined : String(next))}
      disabled={isPending}
    >
      <SelectTrigger className="h-9 w-56 bg-card" aria-label={HRMS_COPY.dashboard.departmentFilter}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
