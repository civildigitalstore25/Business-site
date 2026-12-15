import { formatNumber } from "@/lib/hrms/format";
import type { StatCardProps } from "@/types/hrms";

export function StatCard({ label, value, icon: Icon, hint }: StatCardProps) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-xl border border-border-light bg-card p-5">
      <div className="min-w-0">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <p className="mt-2 text-3xl font-semibold tracking-tight text-navy tabular-nums">
          {typeof value === "number" ? formatNumber(value) : value}
        </p>
        {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
      </div>
      <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-sky/10 text-sky">
        <Icon className="size-5" aria-hidden />
      </span>
    </div>
  );
}
