"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { loginSchema } from "@shared/schemas/auth";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/hrms/common/FormField";
import { AuthCard } from "@/components/hrms/auth/AuthCard";
import { useLogin, useSession } from "@/hooks/hrms/useSession";
import { HRMS_COPY, HRMS_NEXT_PARAM, HRMS_ROUTES } from "@/lib/constants/hrms";
import { errorMessage } from "@/lib/hrms/api-client";
import type { LoginInput } from "@/types/hrms";

const COPY = HRMS_COPY.login;

/** Only same-app HRMS paths are accepted as a post-login destination (no open redirects). */
function safeNext(value: string | null): string {
  if (value && value.startsWith(`${HRMS_ROUTES.root}/`) && !value.startsWith("//") && !value.includes("\\")) {
    return value;
  }
  return HRMS_ROUTES.root;
}

export function LoginForm() {
  const router = useRouter();
  const next = safeNext(useSearchParams().get(HRMS_NEXT_PARAM));
  const { data: session } = useSession();
  const login = useLogin();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });

  // Already signed in (e.g. opened /hrms/login in a new tab): continue.
  useEffect(() => {
    if (session) router.replace(session.mustChangePassword ? HRMS_ROUTES.changePassword : next);
  }, [session, next, router]);

  const onSubmit = handleSubmit((values) => login.mutate(values));

  return (
    <AuthCard title={COPY.title} subtitle={COPY.subtitle}>
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        {login.isError ? (
          <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {errorMessage(login.error)}
          </p>
        ) : null}
        <FormField
          id="email"
          type="email"
          label={COPY.email}
          autoComplete="username"
          autoFocus
          error={errors.email?.message}
          registration={register("email")}
        />
        <FormField
          id="password"
          type="password"
          label={COPY.password}
          autoComplete="current-password"
          error={errors.password?.message}
          registration={register("password")}
        />
        <Button type="submit" size="lg" className="mt-2 h-10" disabled={login.isPending}>
          {login.isPending ? COPY.submitting : COPY.submit}
        </Button>
        <p className="text-center text-xs text-muted-foreground">{COPY.help}</p>
      </form>
    </AuthCard>
  );
}
