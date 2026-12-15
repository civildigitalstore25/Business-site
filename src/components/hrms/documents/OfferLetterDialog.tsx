"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { offerLetterSchema } from "@shared/schemas/documents";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ErrorState } from "@/components/hrms/common/StateViews";
import { useLatestOfferLetter, useSaveOfferLetter } from "@/hooks/hrms/useDocuments";
import { DOCUMENTS_COPY, EMPLOYEES_COPY, HRMS_ROUTES } from "@/lib/constants/hrms";
import { ApiError, errorMessage } from "@/lib/hrms/api-client";
import { todayIso } from "@/lib/hrms/format";
import type {
  DocumentDialogProps,
  DocumentTarget,
  OfferLetterDocument,
  OfferLetterFormProps,
  OfferLetterInput,
} from "@/types/hrms";
import { OfferLetterFields } from "./OfferLetterFields";

const F = DOCUMENTS_COPY.offer;
type EmploymentType = OfferLetterInput["employmentType"];

/** A saved letter fills the form with exactly what was issued. */
function fromLetter(l: OfferLetterDocument): OfferLetterInput {
  return {
    employeeId: l.employee.id,
    issueDate: l.issueDate,
    designation: l.designation,
    department: l.department ?? "",
    joiningDate: l.joiningDate,
    endDate: l.endDate ?? "",
    employmentType: l.employmentType as EmploymentType,
    workLocation: l.workLocation,
    workingDays: l.workingDays,
    noticePeriodDays: l.noticePeriodDays,
    basic: l.basic,
    hra: l.hra,
    fixedAllowance: l.fixedAllowance,
    bondApplicable: l.bondApplicable,
    bondMonths: l.bondMonths ?? undefined,
    bondAmount: l.bondAmount ?? undefined,
    duties: l.duties,
    notes: l.notes ?? "",
  };
}

/** A first letter starts from the employee record and the template defaults. */
function fromEmployee(t: DocumentTarget): Partial<OfferLetterInput> {
  return {
    employeeId: t.id,
    issueDate: todayIso(),
    designation: t.designation ?? "",
    department: t.department ?? "",
    joiningDate: t.joiningDate,
    endDate: "",
    employmentType: t.employmentType as EmploymentType,
    workLocation: F.defaults.workLocation,
    workingDays: F.defaults.workingDays,
    noticePeriodDays: F.defaults.noticePeriodDays,
    bondApplicable: false,
    duties: F.defaults.duties,
    notes: "",
  };
}

function OfferLetterForm({ target, existing, onClose }: OfferLetterFormProps) {
  const router = useRouter();
  const save = useSaveOfferLetter(existing?.id ?? null);
  const { register, control, handleSubmit, setError, formState } = useForm<OfferLetterInput>({
    resolver: zodResolver(offerLetterSchema),
    defaultValues: existing ? fromLetter(existing) : fromEmployee(target),
  });

  const onSubmit = handleSubmit((values) =>
    save.mutate(values, {
      onSuccess: ({ id }) => {
        toast.success(existing ? F.updated : F.created);
        onClose();
        router.push(HRMS_ROUTES.documents.offerLetter(id));
      },
      onError: (err) => {
        if (err instanceof ApiError && err.details?.length) {
          for (const d of err.details) setError(d.path as keyof OfferLetterInput, { message: d.message });
        } else {
          toast.error(errorMessage(err));
        }
      },
    }),
  );

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6">
      <OfferLetterFields register={register} control={control} errors={formState.errors} />
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose} disabled={save.isPending}>
          {EMPLOYEES_COPY.form.cancel}
        </Button>
        <Button type="submit" disabled={save.isPending}>
          {save.isPending ? F.submitting : existing ? F.updateSubmit : F.submit}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function OfferLetterDialog({ target, onOpenChange }: DocumentDialogProps) {
  const latest = useLatestOfferLetter(target?.id ?? null);
  const existing = latest.data ?? null;
  // Wait for the fresh copy loaded on open (not a cached one); later refetches,
  // such as the one after saving, must not unmount the form mid-submit.
  const ready = latest.isSuccess && latest.isFetchedAfterMount;

  return (
    <Dialog open={target !== null} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{ready && existing ? F.updateTitle : F.title}</DialogTitle>
          <DialogDescription>
            {target ? (ready && existing ? F.updateDescription(target.name) : F.description(target.name)) : null}
          </DialogDescription>
        </DialogHeader>
        {!target ? null : latest.isError ? (
          <ErrorState message={errorMessage(latest.error)} onRetry={() => latest.refetch()} />
        ) : !ready ? (
          <p className="py-8 text-center text-sm text-muted-foreground">{EMPLOYEES_COPY.form.loading}</p>
        ) : (
          <OfferLetterForm
            key={`${target.id}-${existing?.id ?? "new"}`}
            target={target}
            existing={existing}
            onClose={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
