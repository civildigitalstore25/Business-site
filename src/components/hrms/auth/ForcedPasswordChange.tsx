"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { AuthCard } from "@/components/hrms/auth/AuthCard";
import { ChangePasswordForm } from "@/components/hrms/auth/ChangePasswordForm";
import { FullPageLoader } from "@/components/hrms/common/StateViews";
import { useSession } from "@/hooks/hrms/useSession";
import { HRMS_COPY, HRMS_ROUTES } from "@/lib/constants/hrms";

const COPY = HRMS_COPY.changePassword;

/** Stand-alone page for accounts that must replace an administrator-set password. */
export function ForcedPasswordChange() {
  const { data: user, isPending } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (!isPending && !user) router.replace(HRMS_ROUTES.login);
  }, [user, isPending, router]);

  if (!user) return <FullPageLoader />;

  return (
    <AuthCard title={COPY.title} subtitle={user.mustChangePassword ? COPY.forcedSubtitle : COPY.subtitle}>
      <ChangePasswordForm onDone={() => router.replace(HRMS_ROUTES.root)} />
    </AuthCard>
  );
}
