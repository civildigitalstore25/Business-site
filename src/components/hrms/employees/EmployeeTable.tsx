"use client";

import { FileSignature, MoreHorizontal, Pencil, ReceiptIndianRupee, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DOCUMENTS_COPY, EMPLOYEES_COPY as C, EMPLOYMENT_STATUS_LABELS, labelFor } from "@/lib/constants/hrms";
import { formatDate } from "@/lib/hrms/format";
import type { EmployeeTableProps, StatusBadgeProps } from "@/types/hrms";

const STATUS_VARIANT: Record<string, "default" | "secondary" | "outline" | "destructive"> = {
  ACTIVE: "default",
  PROBATION: "secondary",
  NOTICE_PERIOD: "outline",
  SUSPENDED: "destructive",
  INACTIVE: "outline",
  SEPARATED: "destructive",
};

export function StatusBadge({ status }: StatusBadgeProps) {
  return <Badge variant={STATUS_VARIANT[status] ?? "outline"}>{labelFor(EMPLOYMENT_STATUS_LABELS, status)}</Badge>;
}

export function EmployeeTable(props: EmployeeTableProps) {
  const { rows, canEdit, canDelete, canOfferLetter, canPayslip, onEdit, onDelete, onOfferLetter, onPayslip } = props;
  const showActions = canEdit || canDelete || canOfferLetter || canPayslip;
  return (
    <div className="overflow-x-auto rounded-xl border border-border-light bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{C.columns.employee}</TableHead>
            <TableHead className="hidden md:table-cell">{C.columns.department}</TableHead>
            <TableHead className="hidden lg:table-cell">{C.columns.designation}</TableHead>
            <TableHead>{C.columns.status}</TableHead>
            <TableHead className="hidden sm:table-cell">{C.columns.joined}</TableHead>
            <TableHead className="hidden lg:table-cell">{C.columns.login}</TableHead>
            {showActions ? <TableHead className="w-12 text-right">{C.columns.actions}</TableHead> : null}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((e) => {
            const name = `${e.firstName} ${e.lastName}`;
            return (
              <TableRow key={e.id}>
                <TableCell>
                  <p className="font-medium text-navy">{name}</p>
                  <p className="text-xs text-muted-foreground">
                    {[e.employeeCode, e.companyEmail].filter(Boolean).join(" · ")}
                  </p>
                </TableCell>
                <TableCell className="hidden md:table-cell">{e.department ?? "—"}</TableCell>
                <TableCell className="hidden lg:table-cell">{e.designation ?? "—"}</TableCell>
                <TableCell>
                  <StatusBadge status={e.status} />
                </TableCell>
                <TableCell className="hidden tabular-nums sm:table-cell">{formatDate(e.joiningDate)}</TableCell>
                <TableCell className="hidden lg:table-cell">{e.hasLogin ? C.hasLogin : C.noLogin}</TableCell>
                {showActions ? (
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        render={<Button variant="ghost" size="icon-sm" aria-label={C.rowActions(name)} />}
                      >
                        <MoreHorizontal />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        {canEdit ? (
                          <DropdownMenuItem onClick={() => onEdit(e)}>
                            <Pencil /> {C.edit}
                          </DropdownMenuItem>
                        ) : null}
                        {canOfferLetter ? (
                          <DropdownMenuItem onClick={() => onOfferLetter(e)}>
                            <FileSignature /> {DOCUMENTS_COPY.menu.offerLetter}
                          </DropdownMenuItem>
                        ) : null}
                        {canPayslip ? (
                          <DropdownMenuItem onClick={() => onPayslip(e)}>
                            <ReceiptIndianRupee /> {DOCUMENTS_COPY.menu.payslip}
                          </DropdownMenuItem>
                        ) : null}
                        {canDelete && (canEdit || canOfferLetter || canPayslip) ? <DropdownMenuSeparator /> : null}
                        {canDelete ? (
                          <DropdownMenuItem variant="destructive" onClick={() => onDelete(e)}>
                            <Trash2 /> {C.delete}
                          </DropdownMenuItem>
                        ) : null}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                ) : null}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
