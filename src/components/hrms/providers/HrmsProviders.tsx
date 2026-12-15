"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { Toaster } from "@/components/ui/sonner";
import { HRMS_QUERY_DEFAULTS } from "@/lib/constants/hrms";
import { ApiError } from "@/lib/hrms/api-client";
import type { ChildrenProps } from "@/types/hrms";

function shouldRetry(failureCount: number, error: unknown) {
  // Never retry client errors (auth, permission, validation); retry network/server errors twice.
  if (error instanceof ApiError && error.status >= 400 && error.status < 500) return false;
  return failureCount < 2;
}

export function HrmsProviders({ children }: ChildrenProps) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: HRMS_QUERY_DEFAULTS.staleTimeMs,
            retry: shouldRetry,
            refetchOnWindowFocus: true,
          },
          mutations: { retry: false },
        },
      }),
  );
  return (
    <QueryClientProvider client={client}>
      {children}
      <Toaster position="top-right" richColors closeButton />
    </QueryClientProvider>
  );
}
