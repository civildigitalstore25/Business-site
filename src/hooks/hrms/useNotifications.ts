"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { HRMS_API, HRMS_QUERY_DEFAULTS, HRMS_QUERY_KEYS } from "@/lib/constants/hrms";
import { api } from "@/lib/hrms/api-client";
import type { NotificationItem } from "@/types/hrms";

const PAGE_SIZE = 10;

export function useNotifications() {
  return useQuery({
    queryKey: HRMS_QUERY_KEYS.notifications,
    queryFn: () =>
      api.get<{ items: NotificationItem[]; unread: number }>(HRMS_API.notifications.list, {
        pageSize: PAGE_SIZE,
      }),
    refetchInterval: HRMS_QUERY_DEFAULTS.notificationPollMs,
  });
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id?: string) =>
      api.post<void>(id ? HRMS_API.notifications.read(id) : HRMS_API.notifications.readAll),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: HRMS_QUERY_KEYS.notifications }),
  });
}
