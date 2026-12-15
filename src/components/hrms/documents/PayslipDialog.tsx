"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { payslipSchema } from "@shared/schemas/documents";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ErrorState } from "@/components/hrms/common/StateViews";
import { useGeneratePayslip, useSalaryRates } from "@/hooks/hrms/useDocuments";
import { DOCUMENTS_COPY, EMPLOYEES_COPY, HRMS_ROUTES } from "@/lib/constants/hrms";
import { ApiError, errorMessage } from "@/lib/hrms/api-client";
import { lastDayOfMonth, todayIso } from "@/lib/hrms/format";
import type { DocumentDialogProps, PayslipFormProps, PayslipInput } from "@/types/hrms";
import { PayslipFields } from "./PayslipFields";

const F = DOCUMENTS_COPY.payslip;

function PayslipForm({ target, rates, onClose }: PayslipFormProps) {
  const router = useRouter();
  const generate = useGeneratePayslip();
  const month = todayIso().slice(0, 7);
  const { register, control, handleSubmit, setError, setValue, formState } = useForm<PayslipInput>({
    resolver: zodResolver(payslipSchema),
    defaultValues: {
      employeeId: target.id,
      month,
      payDate: lastDayOfMonth(month),
      lopDays: 0,
      basic: rates?.basic,
      hra: rates?.hra,
      fixedAllowance: rates?.fixedAllowance,
      professionalTax: 0,
      otherDeductions: 0,
    },
  });

  const onSubmit = handleSubmit((values) =>
    generate.mutate(values, {
      onSuccess: ({ id, replaced }) => {
        toast.success(replaced ? F.replaced : F.created);
        onClose();
        router.push(HRMS_ROUTES.documents.payslip(id));
      },
      onError: (err) => {
        if (err instanceof ApiError && err.details?.length) {
          for (const d of err.details) setError(d.path as keyof PayslipInput, { message: d.message });
        } else {
          toast.error(errorMessage(err));
        }
      },
    }),
  );

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6">
      <p className="text-sm text-muted-foreground">{rates ? F.fromOffer(rates.designation) : F.noOffer}</p>
      <PayslipFields register={register} control={control} errors={formState.errors} setValue={setValue} />
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose} disabled={generate.isPending}>
          {EMPLOYEES_COPY.form.cancel}
        </Button>
        <Button type="submit" disabled={generate.isPending}>
          {generate.isPending ? F.submitting : F.submit}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function PayslipDialog({ target, onOpenChange }: DocumentDialogProps) {
  const rates = useSalaryRates(target?.id ?? null);
  const close = () => onOpenChange(false);

  return (
    <Dialog open={target !== null} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{F.title}</DialogTitle>
          <DialogDescription>{target ? F.description(target.name) : null}</DialogDescription>
        </DialogHeader>
        {!target ? null : rates.isError ? (
          <ErrorState message={errorMessage(rates.error)} onRetry={() => rates.refetch()} />
        ) : rates.isPending ? (
          <p className="py-8 text-center text-sm text-muted-foreground">{EMPLOYEES_COPY.form.loading}</p>
        ) : (
          <PayslipForm key={target.id} target={target} rates={rates.data} onClose={close} />
        )}
      </DialogContent>
    </Dialog>
  );
}
