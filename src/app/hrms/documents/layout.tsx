import { SessionGuard } from "@/components/hrms/auth/SessionGuard";
import { PERMISSIONS } from "@shared/constants/permissions";

/** Generated documents render full-page, without the console shell, so they print cleanly. */
export default function DocumentsLayout({ children }: LayoutProps<"/hrms/documents">) {
  return <SessionGuard anyOf={[PERMISSIONS.offersCreate, PERMISSIONS.payrollPublish]}>{children}</SessionGuard>;
}
