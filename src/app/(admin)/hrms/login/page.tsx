import { Suspense } from "react";
import { LoginForm } from "@/components/hrms/auth/LoginForm";
import { FullPageLoader } from "@/components/hrms/common/StateViews";

export default function HrmsLoginPage() {
  return (
    <Suspense fallback={<FullPageLoader />}>
      <LoginForm />
    </Suspense>
  );
}
