"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { FullPageLoader } from "@/components/hrms/common/StateViews";
import { SessionGuard } from "@/components/hrms/auth/SessionGuard";
import { useSession } from "@/hooks/hrms/useSession";
import { ADMIN_NAV, HRMS_ROUTES } from "@/lib/constants/hrms";
import { canUseAdminConsole } from "@/lib/hrms/permissions";

function Redirector() {
  const { data: user } = useSession();
  const router = useRouter();
  useEffect(() => {
    if (!user) return;
    router.replace(canUseAdminConsole(user, ADMIN_NAV) ? HRMS_ROUTES.admin.overview : HRMS_ROUTES.employee.dashboard);
  }, [user, router]);
  return <FullPageLoader />;
}

/** /hrms → the user's home area: admin console if they can use it, otherwise self-service. */
export function HrmsHomeRedirect() {
  return (
    <SessionGuard>
      <Redirector />
    </SessionGuard>
  );
}
