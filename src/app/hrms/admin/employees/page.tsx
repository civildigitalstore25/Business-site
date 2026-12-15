import { SessionGuard } from "@/components/hrms/auth/SessionGuard";
import { EmployeesPage } from "@/components/hrms/employees/EmployeesPage";
import { PERMISSIONS } from "@shared/constants/permissions";

export default function AdminEmployeesPage() {
  return (
    <SessionGuard anyOf={[PERMISSIONS.employeesRead]}>
      <EmployeesPage />
    </SessionGuard>
  );
}
