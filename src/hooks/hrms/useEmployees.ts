"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { HRMS_API, HRMS_QUERY_KEYS } from "@/lib/constants/hrms";
import { api } from "@/lib/hrms/api-client";
import type {
  CreateEmployeeInput,
  EmployeeCreated,
  EmployeeDetail,
  EmployeeFilters,
  EmployeeFormOptions,
  EmployeeInput,
  EmployeeListItem,
} from "@/types/hrms";

export function useEmployeeList(filters: EmployeeFilters) {
  return useQuery({
    queryKey: HRMS_QUERY_KEYS.employeeList(filters),
    queryFn: () =>
      api.getPage<EmployeeListItem[]>(HRMS_API.employees.list, {
        search: filters.search.trim(),
        departmentId: filters.departmentId,
        status: filters.status,
        page: filters.page,
      }),
    placeholderData: keepPreviousData,
  });
}

export function useEmployee(id: string | null) {
  return useQuery({
    queryKey: HRMS_QUERY_KEYS.employee(id ?? ""),
    queryFn: () => api.get<EmployeeDetail>(HRMS_API.employees.item(id ?? "")),
    enabled: !!id,
    // The edit form is filled once from this data, so always load a fresh copy when
    // it opens, and never refetch underneath someone who is typing.
    staleTime: 0,
    refetchOnWindowFocus: false,
  });
}

export function useEmployeeFormOptions(enabled: boolean) {
  return useQuery({
    queryKey: HRMS_QUERY_KEYS.employeeOptions,
    queryFn: () => api.get<EmployeeFormOptions>(HRMS_API.employees.formOptions),
    enabled,
    staleTime: 60_000,
  });
}

/** Any change to employees also changes dashboard numbers. */
function useInvalidateEmployees() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: HRMS_QUERY_KEYS.employees }),
      queryClient.invalidateQueries({ queryKey: ["hrms", "dashboard"] }),
    ]);
}

export function useCreateEmployee() {
  const invalidate = useInvalidateEmployees();
  return useMutation({
    mutationFn: (input: CreateEmployeeInput) => api.post<EmployeeCreated>(HRMS_API.employees.list, input),
    onSuccess: invalidate,
  });
}

export function useUpdateEmployee(id: string) {
  const queryClient = useQueryClient();
  const invalidate = useInvalidateEmployees();
  return useMutation({
    mutationFn: (input: EmployeeInput) => api.patch<EmployeeDetail>(HRMS_API.employees.item(id), input),
    onSuccess: (saved) => {
      queryClient.setQueryData(HRMS_QUERY_KEYS.employee(id), saved);
      return invalidate();
    },
  });
}

export function useDeleteEmployee() {
  const invalidate = useInvalidateEmployees();
  return useMutation({
    mutationFn: (id: string) => api.delete<void>(HRMS_API.employees.item(id)),
    onSuccess: invalidate,
  });
}
