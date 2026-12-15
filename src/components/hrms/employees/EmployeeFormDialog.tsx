"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { createEmployeeSchema, employeeInputSchema as employeeSchema } from "@shared/schemas/employee";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ErrorState } from "@/components/hrms/common/StateViews";
import { useCreateEmployee, useEmployee, useEmployeeFormOptions, useUpdateEmployee } from "@/hooks/hrms/useEmployees";
import { EMPLOYEES_COPY } from "@/lib/constants/hrms";
import { ApiError, errorMessage } from "@/lib/hrms/api-client";
import type { CreateEmployeeInput, EmployeeDetail, EmployeeFormBodyProps, EmployeeFormDialogProps } from "@/types/hrms";
import { EmployeeFormFields } from "./EmployeeFormFields";

const F = EMPLOYEES_COPY.form;

const EMPTY: CreateEmployeeInput = {
  firstName: "",
  lastName: "",
  companyEmail: "",
  personalEmail: "",
  mobile: "",
  gender: "",
  dateOfBirth: "",
  departmentId: "",
  designationId: "",
  reportingManagerId: "",
  employmentType: "FULL_TIME",
  status: "PROBATION",
  workArrangement: "OFFICE",
  joiningDate: new Date().toISOString().slice(0, 10),
  workLocation: "",
  createLogin: false,
};

function toDefaults(e: EmployeeDetail): CreateEmployeeInput {
  return {
    ...EMPTY,
    firstName: e.firstName,
    lastName: e.lastName,
    companyEmail: e.companyEmail ?? "",
    personalEmail: e.personalEmail ?? "",
    mobile: e.mobile ?? "",
    gender: (e.gender ?? "") as CreateEmployeeInput["gender"],
    dateOfBirth: e.dateOfBirth ?? "",
    departmentId: e.departmentId ?? "",
    designationId: e.designationId ?? "",
    reportingManagerId: e.reportingManagerId ?? "",
    employmentType: e.employmentType as CreateEmployeeInput["employmentType"],
    status: e.status as CreateEmployeeInput["status"],
    workArrangement: e.workArrangement as CreateEmployeeInput["workArrangement"],
    joiningDate: e.joiningDate,
    workLocation: e.workLocation ?? "",
  };
}

function EmployeeFormBody({ employeeId, defaults, onClose, onCreated }: EmployeeFormBodyProps) {
  const isCreate = employeeId === null;
  const options = useEmployeeFormOptions(true);
  const create = useCreateEmployee();
  const update = useUpdateEmployee(employeeId ?? "");
  const pending = create.isPending || update.isPending;
  const { register, control, handleSubmit, setError, formState } = useForm<CreateEmployeeInput>({
    resolver: zodResolver(createEmployeeSchema),
    defaultValues: defaults,
  });

  const onError = (err: unknown) => {
    if (err instanceof ApiError && err.details?.length) {
      for (const d of err.details) setError(d.path as keyof CreateEmployeeInput, { message: d.message });
    } else {
      toast.error(errorMessage(err));
    }
  };

  const onSubmit = handleSubmit((values) => {
    if (isCreate) {
      create.mutate(values, {
        onSuccess: (result) => {
          toast.success(F.created);
          onClose();
          onCreated(result);
        },
        onError,
      });
    } else {
      update.mutate(employeeSchema.parse(values), {
        onSuccess: () => {
          toast.success(F.updated);
          onClose();
        },
        onError,
      });
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6">
      <EmployeeFormFields
        isCreate={isCreate}
        register={register}
        control={control}
        errors={formState.errors}
        options={options.data}
      />
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose} disabled={pending}>
          {F.cancel}
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? F.saving : isCreate ? F.create : F.save}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function EmployeeFormDialog({ open, employeeId, onOpenChange, onCreated }: EmployeeFormDialogProps) {
  const detail = useEmployee(open ? employeeId : null);
  const close = () => onOpenChange(false);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{employeeId ? F.editTitle : F.createTitle}</DialogTitle>
          <DialogDescription>{F.description}</DialogDescription>
        </DialogHeader>
        {employeeId === null ? (
          <EmployeeFormBody employeeId={null} defaults={EMPTY} onClose={close} onCreated={onCreated} />
        ) : detail.isError ? (
          <ErrorState message={errorMessage(detail.error)} onRetry={() => detail.refetch()} />
        ) : detail.data && detail.isFetchedAfterMount ? (
          <EmployeeFormBody
            key={detail.data.id}
            employeeId={employeeId}
            defaults={toDefaults(detail.data)}
            onClose={close}
            onCreated={onCreated}
          />
        ) : (
          <p className="py-8 text-center text-sm text-muted-foreground">{F.loading}</p>
        )}
      </DialogContent>
    </Dialog>
  );
}
