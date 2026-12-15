"use client";

import { Plus, Users } from "lucide-react";
import { useCallback, useState } from "react";
import { PERMISSIONS } from "@shared/constants/permissions";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/hrms/common/PageHeader";
import { EmptyState, ErrorState } from "@/components/hrms/common/StateViews";
import { OfferLetterDialog } from "@/components/hrms/documents/OfferLetterDialog";
import { PayslipDialog } from "@/components/hrms/documents/PayslipDialog";
import { useEmployeeFormOptions, useEmployeeList } from "@/hooks/hrms/useEmployees";
import { useSession } from "@/hooks/hrms/useSession";
import { EMPLOYEES_COPY as C } from "@/lib/constants/hrms";
import { errorMessage } from "@/lib/hrms/api-client";
import { hasAnyPermission } from "@/lib/hrms/permissions";
import type {
  DocumentTarget,
  EmployeeCreated,
  EmployeeFilters,
  EmployeeFormOptions,
  EmployeeListItem,
  PaginationBarProps,
} from "@/types/hrms";
import { DeleteEmployeeDialog, LoginCreatedDialog } from "./EmployeeDialogs";
import { EmployeeFormDialog } from "./EmployeeFormDialog";
import { EmployeeTable } from "./EmployeeTable";
import { EmployeeToolbar } from "./EmployeeToolbar";

const SKELETON_ROWS = 6;

const rowTarget = (e: EmployeeListItem): DocumentTarget => ({
  id: e.id,
  name: `${e.firstName} ${e.lastName}`,
  designation: e.designation,
  department: e.department,
  employmentType: e.employmentType,
  joiningDate: e.joiningDate,
});

/** A just-created employee carries ids; the form options give their names. */
function createdTarget({ employee: e }: EmployeeCreated, options: EmployeeFormOptions | undefined): DocumentTarget {
  const label = (items: Array<{ id: string; label: string }> | undefined, id: string | null) =>
    items?.find((i) => i.id === id)?.label ?? null;
  return {
    id: e.id,
    name: `${e.firstName} ${e.lastName}`,
    designation: label(options?.designations, e.designationId),
    department: label(options?.departments, e.departmentId),
    employmentType: e.employmentType,
    joiningDate: e.joiningDate,
  };
}

function PaginationBar({ page, totalPages, total, onPage }: PaginationBarProps) {
  return (
    <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground">
      <span className="tabular-nums">{C.pageOf(page, totalPages, total)}</span>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => onPage(page - 1)}>
          {C.prev}
        </Button>
        <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => onPage(page + 1)}>
          {C.next}
        </Button>
      </div>
    </div>
  );
}

export function EmployeesPage() {
  const { data: user } = useSession();
  const [filters, setFilters] = useState<EmployeeFilters>({ search: "", page: 1 });
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<EmployeeListItem | null>(null);
  const [createdLogin, setCreatedLogin] = useState<EmployeeCreated["login"]>(null);
  const [offerTarget, setOfferTarget] = useState<DocumentTarget | null>(null);
  const [payslipTarget, setPayslipTarget] = useState<DocumentTarget | null>(null);
  /** Offer letter to open once the new-login dialog is closed. */
  const [pendingOffer, setPendingOffer] = useState<DocumentTarget | null>(null);
  const { data, isPending, isError, error, refetch, isFetching } = useEmployeeList(filters);
  const onFilters = useCallback((next: EmployeeFilters) => setFilters(next), []);

  const canCreate = hasAnyPermission(user, [PERMISSIONS.employeesCreate]);
  const canEdit = hasAnyPermission(user, [PERMISSIONS.employeesUpdate]);
  const canDelete = hasAnyPermission(user, [PERMISSIONS.employeesDeactivate]);
  const canOfferLetter = hasAnyPermission(user, [PERMISSIONS.offersCreate]);
  const canPayslip = hasAnyPermission(user, [PERMISSIONS.payrollPublish]);
  const options = useEmployeeFormOptions(canCreate);

  const onCreated = (result: EmployeeCreated) => {
    const target = canOfferLetter ? createdTarget(result, options.data) : null;
    if (result.login) {
      setCreatedLogin(result.login);
      setPendingOffer(target);
    } else {
      setOfferTarget(target);
    }
  };

  const closeLoginDialog = () => {
    setCreatedLogin(null);
    setOfferTarget(pendingOffer);
    setPendingOffer(null);
  };

  const openForm = (id: string | null) => {
    setEditingId(id);
    setFormOpen(true);
  };

  return (
    <>
      <PageHeader
        title={C.title}
        description={C.subtitle}
        actions={
          canCreate ? (
            <Button onClick={() => openForm(null)}>
              <Plus /> {C.add}
            </Button>
          ) : null
        }
      />
      <div className="mt-6 flex flex-col gap-4">
        <EmployeeToolbar filters={filters} onChange={onFilters} />
        {isPending ? (
          <div className="flex flex-col gap-2">
            {Array.from({ length: SKELETON_ROWS }, (_, i) => (
              <Skeleton key={i} className="h-14 w-full rounded-lg" />
            ))}
          </div>
        ) : isError ? (
          <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
        ) : data.data.length === 0 ? (
          <EmptyState icon={Users} title={C.emptyTitle} body={C.emptyBody} />
        ) : (
          <div className={isFetching ? "opacity-70 transition-opacity" : undefined}>
            <EmployeeTable
              rows={data.data}
              canEdit={canEdit}
              canDelete={canDelete}
              canOfferLetter={canOfferLetter}
              canPayslip={canPayslip}
              onEdit={(row) => openForm(row.id)}
              onDelete={setDeleting}
              onOfferLetter={(row) => setOfferTarget(rowTarget(row))}
              onPayslip={(row) => setPayslipTarget(rowTarget(row))}
            />
          </div>
        )}
        {data?.meta && data.data.length > 0 ? (
          <PaginationBar
            page={data.meta.page}
            totalPages={data.meta.totalPages}
            total={data.meta.total}
            onPage={(page) => setFilters({ ...filters, page })}
          />
        ) : null}
      </div>

      <EmployeeFormDialog
        open={formOpen}
        employeeId={editingId}
        onOpenChange={setFormOpen}
        onCreated={onCreated}
      />
      <DeleteEmployeeDialog employee={deleting} onOpenChange={(open) => !open && setDeleting(null)} />
      <LoginCreatedDialog login={createdLogin} onOpenChange={(open) => !open && closeLoginDialog()} />
      <OfferLetterDialog target={offerTarget} onOpenChange={(open) => !open && setOfferTarget(null)} />
      <PayslipDialog target={payslipTarget} onOpenChange={(open) => !open && setPayslipTarget(null)} />
    </>
  );
}
