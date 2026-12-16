import { SessionGuard } from "@/components/hrms/auth/SessionGuard";
import { HrmsShell } from "@/components/hrms/shell/HrmsShell";
import { ADMIN_CONSOLE_PERMISSIONS } from "@/constants/hrms";

export default function AdminLayout({ children }: LayoutProps<"/hrms/admin">) {
  return (
    <SessionGuard anyOf={ADMIN_CONSOLE_PERMISSIONS}>
      <HrmsShell area="admin">{children}</HrmsShell>
    </SessionGuard>
  );
}
