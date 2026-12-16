import { SessionGuard } from "@/components/hrms/auth/SessionGuard";
import { HrmsShell } from "@/components/hrms/shell/HrmsShell";

export default function EmployeeLayout({ children }: LayoutProps<"/hrms/employee">) {
  return (
    <SessionGuard requireEmployee>
      <HrmsShell area="employee">{children}</HrmsShell>
    </SessionGuard>
  );
}
