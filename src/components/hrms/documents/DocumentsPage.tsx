"use client";

import { FileText } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { DOCUMENT_KINDS } from "@shared/schemas/documents";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/hrms/common/PageHeader";
import { SelectField } from "@/components/hrms/common/SelectField";
import { EmptyState, ErrorState } from "@/components/hrms/common/StateViews";
import { useDeleteDocument, useDocumentList } from "@/hooks/hrms/useDocuments";
import { DOCUMENTS_COPY as C } from "@/lib/constants/hrms";
import { errorMessage } from "@/lib/hrms/api-client";
import type {
  DeleteDocumentDialogProps,
  DocumentFilters,
  DocumentKind,
  DocumentListItem,
  DocumentTarget,
} from "@/types/hrms";
import { OfferLetterDialog } from "./OfferLetterDialog";
import { DocumentTable } from "./DocumentTable";

const SKELETON_ROWS = 5;

/** The saved letter supplies every other field, so the name and id are enough here. */
const letterTarget = (d: DocumentListItem): DocumentTarget => ({
  id: d.employeeId,
  name: d.employeeName,
  designation: d.subject,
  department: null,
  employmentType: "FULL_TIME",
  joiningDate: d.date,
});
const KIND_OPTIONS = DOCUMENT_KINDS.map((value) => ({ value, label: C.kinds[value] ?? value }));

function DeleteDocumentDialog({ document, onOpenChange }: DeleteDocumentDialogProps) {
  const mutation = useDeleteDocument();
  const confirm = () => {
    if (!document) return;
    mutation.mutate(document, {
      onSuccess: () => {
        toast.success(C.deleted);
        onOpenChange(false);
      },
      onError: (err) => toast.error(errorMessage(err)),
    });
  };

  return (
    <Dialog open={document !== null} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{C.deleteTitle}</DialogTitle>
          <DialogDescription>
            {document ? C.deleteBody(C.kinds[document.kind] ?? "", document.employeeName) : null}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={mutation.isPending}>
            {C.cancel}
          </Button>
          <Button variant="destructive" onClick={confirm} disabled={mutation.isPending}>
            {C.confirmDelete}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function DocumentsPage() {
  const [filters, setFilters] = useState<DocumentFilters>({});
  const [deleting, setDeleting] = useState<DocumentListItem | null>(null);
  const [editing, setEditing] = useState<DocumentTarget | null>(null);
  const { data, isPending, isError, error, refetch } = useDocumentList(filters);

  return (
    <>
      <PageHeader title={C.title} description={C.subtitle} />
      <div className="mt-6 flex flex-col gap-4">
        <SelectField
          id="document-kind"
          label={C.kindFilter}
          className="max-w-xs"
          value={filters.kind ?? ""}
          noneLabel={C.allKinds}
          options={KIND_OPTIONS}
          onChange={(v) => setFilters({ kind: (v || undefined) as DocumentKind | undefined })}
        />
        {isPending ? (
          <div className="flex flex-col gap-2">
            {Array.from({ length: SKELETON_ROWS }, (_, i) => (
              <Skeleton key={i} className="h-14 w-full rounded-lg" />
            ))}
          </div>
        ) : isError ? (
          <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
        ) : data.length === 0 ? (
          <EmptyState icon={FileText} title={C.emptyTitle} body={C.emptyBody} />
        ) : (
          <DocumentTable rows={data} onEdit={(d) => setEditing(letterTarget(d))} onDelete={setDeleting} />
        )}
      </div>
      <OfferLetterDialog target={editing} onOpenChange={(open) => !open && setEditing(null)} />
      <DeleteDocumentDialog document={deleting} onOpenChange={(open) => !open && setDeleting(null)} />
    </>
  );
}
