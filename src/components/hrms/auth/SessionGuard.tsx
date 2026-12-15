"use client";

import { ShieldOff, UserX } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState, ErrorState, FullPageLoader } from "@/components/hrms/common/StateViews";
import { useSession } from "@/hooks/hrms/useSession";
import { HRMS_COPY, HRMS_NEXT_PARAM, HRMS_ROUTES } from "@/lib/constants/hrms";
import { errorMessage } from "@/lib/hrms/api-client";
import { hasAnyPermission } from "@/lib/hrms/permissions";
import type { SessionGuardProps } from "@/types/hrms";

/**
 * Client-side routing guard. It only decides what to render; every API call is
 * authorised again on the server, so bypassing this component exposes nothing.
 */
export function SessionGuard({ children, anyOf, requireEmployee }: SessionGuardProps) {
  const { data: user, isPending, isError, error, refetch } = useSession();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (isPending || isError) return;
    if (!user) {
      router.replace(`${HRMS_ROUTES.login}?${HRMS_NEXT_PARAM}=${encodeURIComponent(pathname)}`);
    } else if (user.mustChangePassword) {
      router.replace(HRMS_ROUTES.changePassword);
    }
  }, [user, isPending, isError, pathname, router]);

  if (isPending) return <FullPageLoader />;
  if (isError) {
    return (
      <div className="flex min-h-dvh items-center justify-center p-6">
        <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
      </div>
    );
  }
  if (!user || user.mustChangePassword) return <FullPageLoader />;

  const blocked = !hasAnyPermission(user, anyOf)
    ? { icon: ShieldOff, title: HRMS_COPY.guard.forbiddenTitle, body: HRMS_COPY.guard.forbiddenBody }
    : requireEmployee && !user.employee
      ? { icon: UserX, title: HRMS_COPY.guard.noEmployeeTitle, body: HRMS_COPY.guard.noEmployeeBody }
      : null;

  if (blocked) {
    return (
      <div className="flex min-h-dvh items-center justify-center p-6">
        <EmptyState
          {...blocked}
          action={
            <Link href={HRMS_ROUTES.root} className={buttonVariants({ variant: "outline", size: "sm" })}>
              {HRMS_COPY.guard.goHome}
            </Link>
          }
        />
      </div>
    );
  }
  return <>{children}</>;
}
