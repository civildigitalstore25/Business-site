import { formatNumber } from "@/lib/hrms/format";
import type { ChartTooltipProps } from "@/types/hrms";

/** Hover card for single-series charts: category on top, value with its unit below. */
export function ChartTooltip({ active, payload, label, valueLabel, formatLabel }: ChartTooltipProps) {
  const value = payload?.[0]?.value;
  if (!active || value === undefined) return null;
  const heading = formatLabel ? formatLabel(String(label)) : String(label);
  return (
    <div className="rounded-lg border border-border-light bg-card px-3 py-2 text-xs shadow-md">
      <p className="font-medium text-navy">{heading}</p>
      <p className="mt-0.5 text-muted-foreground">
        {valueLabel}: <span className="font-semibold text-foreground tabular-nums">{formatNumber(Number(value))}</span>
      </p>
    </div>
  );
}
