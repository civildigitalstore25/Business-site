"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { HRMS_API, HRMS_QUERY_KEYS } from "@/lib/constants/hrms";
import { api } from "@/lib/hrms/api-client";
import type { DashboardOverview, DepartmentOption } from "@/types/hrms";

export function useDashboardOverview(departmentId?: string) {
  return useQuery({
    queryKey: HRMS_QUERY_KEYS.dashboard(departmentId),
    queryFn: () => api.get<DashboardOverview>(HRMS_API.dashboard.overview, { departmentId }),
    placeholderData: keepPreviousData,
  });
}

export function useDepartments() {
  return useQuery({
    queryKey: HRMS_QUERY_KEYS.departments,
    queryFn: () => api.get<DepartmentOption[]>(HRMS_API.departments),
    staleTime: 5 * 60_000,
  });
}
