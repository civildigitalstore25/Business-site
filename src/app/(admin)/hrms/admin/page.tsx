import { SessionGuard } from "@/components/hrms/auth/SessionGuard";
import { AdminDashboard } from "@/components/hrms/dashboard/AdminDashboard";
import { PERMISSIONS } from "@shared/constants/permissions";

export default function AdminOverviewPage() {
  return (
    <SessionGuard anyOf={[PERMISSIONS.dashboardView]}>
      <AdminDashboard />
    </SessionGuard>
  );
}
