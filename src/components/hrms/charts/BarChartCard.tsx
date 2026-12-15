"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Panel } from "@/components/hrms/common/Panel";
import { EmptyState } from "@/components/hrms/common/StateViews";
import { CHART_TOKENS, HRMS_COPY } from "@/lib/constants/hrms";
import { labelFor } from "@/lib/constants/hrms/labels";
import type { ChartCardProps } from "@/types/hrms";
import { ChartTooltip } from "./ChartTooltip";
import { DataTableSr } from "./DataTableSr";

const T = CHART_TOKENS;
const tick = { fontSize: T.axisFontSize, fill: T.axis };

/** Single-series horizontal bar chart for category counts (one hue, sorted by size). */
export function BarChartCard({ title, note, rows, labels, valueLabel }: ChartCardProps) {
  const data = rows.map((r) => ({ name: labels ? labelFor(labels, r.name) : r.name, count: r.count }));

  return (
    <Panel title={title} note={note}>
      {data.length === 0 ? (
        <EmptyState title={HRMS_COPY.dashboard.empty.chart} />
      ) : (
        <>
          <div aria-hidden className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} layout="vertical" margin={{ top: 0, right: 16, bottom: 0, left: 0 }}>
                <CartesianGrid horizontal={false} stroke={T.grid} />
                <XAxis type="number" allowDecimals={false} tick={tick} axisLine={false} tickLine={false} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={T.categoryAxisWidth}
                  tick={tick}
                  axisLine={false}
                  tickLine={false}
                  interval={0}
                />
                <Tooltip cursor={{ fill: T.cursor }} content={<ChartTooltip valueLabel={valueLabel} />} />
                <Bar dataKey="count" fill={T.series} radius={T.barRadiusHorizontal} maxBarSize={T.maxBarSize} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <DataTableSr caption={title} header={["", valueLabel]} rows={data.map((d) => [d.name, d.count])} />
        </>
      )}
    </Panel>
  );
}
