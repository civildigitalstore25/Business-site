"use client";

import { useOfferLetter, usePayslip } from "@/hooks/hrms/useDocuments";
import { offerLetterFileName, payslipFileName } from "@/lib/hrms/documents";
import type { DocumentRouteProps } from "@/types/hrms";
import { DocumentPage } from "./DocumentPage";
import { OfferLetterView } from "./OfferLetterView";
import { PayslipView } from "./PayslipView";

export function OfferLetterRoute({ id }: DocumentRouteProps) {
  const { data, isPending, error } = useOfferLetter(id);
  return (
    <DocumentPage fileName={data ? offerLetterFileName(data) : undefined} isPending={isPending} error={error}>
      {data ? <OfferLetterView letter={data} /> : null}
    </DocumentPage>
  );
}

export function PayslipRoute({ id }: DocumentRouteProps) {
  const { data, isPending, error } = usePayslip(id);
  return (
    <DocumentPage fileName={data ? payslipFileName(data) : undefined} isPending={isPending} error={error}>
      {data ? <PayslipView payslip={data} /> : null}
    </DocumentPage>
  );
}
