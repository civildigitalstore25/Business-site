"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { changePasswordSchema } from "@shared/schemas/auth";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/hrms/common/FormField";
import { useChangePassword } from "@/hooks/hrms/useSession";
import { HRMS_COPY } from "@/lib/constants/hrms";
import { ApiError, errorMessage } from "@/lib/hrms/api-client";
import type { ChangePasswordFormProps, ChangePasswordInput } from "@/types/hrms";

const COPY = HRMS_COPY.changePassword;

export function ChangePasswordForm({ onDone }: ChangePasswordFormProps) {
  const mutation = useChangePassword();
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<ChangePasswordInput>({ resolver: zodResolver(changePasswordSchema) });

  const onSubmit = handleSubmit((values) =>
    mutation.mutate(values, {
      onSuccess: () => {
        reset();
        toast.success(COPY.success);
        onDone?.();
      },
      onError: (err) => {
        // Map server-side field errors (e.g. wrong current password) onto the form.
        if (err instanceof ApiError && err.details?.length) {
          for (const d of err.details) setError(d.path as keyof ChangePasswordInput, { message: d.message });
        } else {
          toast.error(errorMessage(err));
        }
      },
    }),
  );

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <FormField
        id="currentPassword"
        type="password"
        label={COPY.current}
        autoComplete="current-password"
        error={errors.currentPassword?.message}
        registration={register("currentPassword")}
      />
      <FormField
        id="newPassword"
        type="password"
        label={COPY.next}
        autoComplete="new-password"
        hint={COPY.hint}
        error={errors.newPassword?.message}
        registration={register("newPassword")}
      />
      <FormField
        id="confirmPassword"
        type="password"
        label={COPY.confirm}
        autoComplete="new-password"
        error={errors.confirmPassword?.message}
        registration={register("confirmPassword")}
      />
      <Button type="submit" size="lg" className="mt-2 h-10" disabled={mutation.isPending}>
        {mutation.isPending ? COPY.submitting : COPY.submit}
      </Button>
    </form>
  );
}
