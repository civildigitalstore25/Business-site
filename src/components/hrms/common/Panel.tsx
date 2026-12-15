import { cn } from "@/lib/utils";
import type { PanelProps } from "@/types/hrms";

/** Titled card used for charts and lists on dashboards. */
export function Panel({ title, note, children, className }: PanelProps) {
  return (
    <section className={cn("flex flex-col rounded-xl border border-border-light bg-card", className)}>
      <header className="px-5 pt-5">
        <h2 className="text-sm font-semibold text-navy">{title}</h2>
        {note ? <p className="mt-0.5 text-xs text-muted-foreground">{note}</p> : null}
      </header>
      <div className="flex-1 p-5 pt-4">{children}</div>
    </section>
  );
}
