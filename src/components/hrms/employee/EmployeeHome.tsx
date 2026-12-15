"use client";

import { ShieldCheck } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { PageHeader } from "@/components/hrms/common/PageHeader";
import { Panel } from "@/components/hrms/common/Panel";
import { useSession } from "@/hooks/hrms/useSession";
import { HRMS_COPY, HRMS_ROUTES } from "@/lib/constants/hrms";
import { formatDate } from "@/lib/hrms/format";
import type { InfoTileProps } from "@/types/hrms";

const C = HRMS_COPY.employeeHome;

function InfoTile({ label, value }: InfoTileProps) {
  return (
    <div className="rounded-xl border border-border-light bg-card p-4">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className="mt-1 truncate text-base font-semibold text-navy">{value}</p>
    </div>
  );
}

/** Employee self-service home. Further cards (attendance, leave, payslip) arrive with their modules. */
export function EmployeeHome() {
  const { data: user } = useSession();
  const employee = user?.employee;
  if (!employee) return null;

  return (
    <>
      <PageHeader title={`${C.greeting}, ${employee.firstName}`} description={C.subtitle} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <InfoTile label={C.employeeId} value={employee.employeeCode} />
        <InfoTile label={C.designation} value={employee.designation ?? C.notSet} />
        <InfoTile label={C.department} value={employee.department ?? C.notSet} />
        <InfoTile label={C.joiningDate} value={formatDate(employee.joiningDate)} />
      </div>
      <Panel title={C.securityTitle}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-start gap-2 text-sm text-muted-foreground">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-sky" aria-hidden />
            {C.securityBody}
          </p>
          <Link href={HRMS_ROUTES.employee.settings} className={buttonVariants({ variant: "outline" })}>
            {HRMS_COPY.shell.changePassword}
          </Link>
        </div>
      </Panel>
    </>
  );
}
