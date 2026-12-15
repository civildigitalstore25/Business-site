"use client";

import { Eye, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DOCUMENTS_COPY as C, HRMS_ROUTES } from "@/lib/constants/hrms";
import { formatDate, formatInr, formatLongMonth } from "@/lib/hrms/format";
import type { DocumentListItem, DocumentTableProps } from "@/types/hrms";

const href = (d: DocumentListItem) =>
  d.kind === "OFFER_LETTER" ? HRMS_ROUTES.documents.offerLetter(d.id) : HRMS_ROUTES.documents.payslip(d.id);

export function DocumentTable({ rows, onEdit, onDelete }: DocumentTableProps) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border-light bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{C.columns.employee}</TableHead>
            <TableHead>{C.columns.type}</TableHead>
            <TableHead className="hidden md:table-cell">{C.columns.subject}</TableHead>
            <TableHead className="hidden text-right sm:table-cell">{C.columns.amount}</TableHead>
            <TableHead className="hidden lg:table-cell">{C.columns.date}</TableHead>
            <TableHead className="w-12 text-right">{C.columns.actions}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((d) => (
            <TableRow key={`${d.kind}-${d.id}`}>
              <TableCell>
                <Link href={href(d)} className="font-medium text-navy hover:underline">
                  {d.employeeName}
                </Link>
                <p className="text-xs text-muted-foreground">{d.employeeCode}</p>
              </TableCell>
              <TableCell>
                <Badge variant={d.kind === "OFFER_LETTER" ? "secondary" : "outline"}>{C.kinds[d.kind]}</Badge>
              </TableCell>
              <TableCell className="hidden md:table-cell">
                {d.kind === "PAYSLIP" ? formatLongMonth(d.subject) : d.subject}
              </TableCell>
              <TableCell className="hidden text-right tabular-nums sm:table-cell">{formatInr(d.amount)}</TableCell>
              <TableCell className="hidden tabular-nums lg:table-cell">{formatDate(d.date)}</TableCell>
              <TableCell className="text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={<Button variant="ghost" size="icon-sm" aria-label={C.rowActions(d.employeeName)} />}
                  >
                    <MoreHorizontal />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem render={<Link href={href(d)} />}>
                      <Eye /> {C.view}
                    </DropdownMenuItem>
                    {d.kind === "OFFER_LETTER" ? (
                      <DropdownMenuItem onClick={() => onEdit(d)}>
                        <Pencil /> {C.edit}
                      </DropdownMenuItem>
                    ) : null}
                    <DropdownMenuItem variant="destructive" onClick={() => onDelete(d)}>
                      <Trash2 /> {C.delete}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
