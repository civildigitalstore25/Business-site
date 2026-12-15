import { AlertTriangle, Inbox } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HRMS_COPY } from "@/lib/constants/hrms";
import type { EmptyStateProps, ErrorStateProps } from "@/types/hrms";

export function EmptyState({ title, body, icon: Icon = Inbox, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-4 py-10 text-center">
      <Icon className="size-8 text-muted-foreground/60" aria-hidden />
      <p className="text-sm font-medium text-foreground">{title}</p>
      {body ? <p className="max-w-sm text-sm text-muted-foreground">{body}</p> : null}
      {action}
    </div>
  );
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center gap-3 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-10 text-center"
    >
      <AlertTriangle className="size-7 text-destructive" aria-hidden />
      <p className="max-w-md text-sm text-foreground">{message}</p>
      {onRetry ? (
        <Button variant="outline" size="sm" onClick={onRetry}>
          {HRMS_COPY.errors.retry}
        </Button>
      ) : null}
    </div>
  );
}

export function FullPageLoader() {
  return (
    <div className="flex min-h-dvh flex-1 items-center justify-center bg-off-white" aria-busy>
      <div className="flex flex-col items-center gap-4">
        <div className="size-10 animate-spin rounded-full border-2 border-sky/20 border-t-sky" />
        <p className="text-xs font-medium tracking-wide text-muted-foreground">
          {HRMS_COPY.guard.loading}
        </p>
      </div>
    </div>
  );
}
