"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { HRMS_API, HRMS_QUERY_KEYS } from "@/lib/constants/hrms";
import { api, ApiError } from "@/lib/hrms/api-client";
import type { ChangePasswordInput, LoginInput, SessionUser } from "@/types/hrms";

/** The signed-in user, or null when signed out. Network/server errors surface as query errors. */
export function useSession() {
  return useQuery({
    queryKey: HRMS_QUERY_KEYS.session,
    queryFn: async () => {
      try {
        return await api.get<SessionUser>(HRMS_API.auth.me);
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) return null;
        throw err;
      }
    },
    retry: false,
    staleTime: 5 * 60_000,
  });
}

export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: LoginInput) => api.post<SessionUser>(HRMS_API.auth.login, input),
    onSuccess: (user) => {
      queryClient.clear();
      queryClient.setQueryData(HRMS_QUERY_KEYS.session, user);
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api.post<void>(HRMS_API.auth.logout),
    // Drop every cached HR record from memory whether or not the request succeeded.
    onSettled: () => {
      queryClient.clear();
      queryClient.setQueryData(HRMS_QUERY_KEYS.session, null);
    },
  });
}

export function useChangePassword() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: ChangePasswordInput) => api.post<void>(HRMS_API.auth.changePassword, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: HRMS_QUERY_KEYS.session }),
  });
}
