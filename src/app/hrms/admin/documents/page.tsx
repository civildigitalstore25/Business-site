import { SessionGuard } from "@/components/hrms/auth/SessionGuard";
import { DocumentsPage } from "@/components/hrms/documents/DocumentsPage";
import { PERMISSIONS } from "@shared/constants/permissions";

export default function AdminDocumentsPage() {
  return (
    <SessionGuard anyOf={[PERMISSIONS.offersCreate, PERMISSIONS.payrollPublish]}>
      <DocumentsPage />
    </SessionGuard>
  );
}
