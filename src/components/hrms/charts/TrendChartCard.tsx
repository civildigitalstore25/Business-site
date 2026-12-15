"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Panel } from "@/components/hrms/common/Panel";
import { CHART_TOKENS } from "@/lib/constants/hrms";
import { formatMonth } from "@/lib/hrms/format";
import type { TrendChartProps } from "@/types/hrms";
import { ChartTooltip } from "./ChartTooltip";
import { DataTableSr } from "./DataTableSr";

const T = CHART_TOKENS;
const tick = { fontSize: T.axisFontSize, fill: T.axis };

/** Monthly counts as columns: discrete events per period read better as bars than a line. */
export function TrendChartCard({ title, note, rows, valueLabel }: TrendChartProps) {
  return (
    <Panel title={title} note={note}>
      <div aria-hidden className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={rows} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
            <CartesianGrid vertical={false} stroke={T.grid} />
            <XAxis
              dataKey="month"
              tickFormatter={formatMonth}
              tick={tick}
              axisLine={false}
              tickLine={false}
              interval="preserveStartEnd"
              minTickGap={8}
            />
            <YAxis allowDecimals={false} tick={tick} axisLine={false} tickLine={false} />
            <Tooltip
              cursor={{ fill: T.cursor }}
              content={<ChartTooltip valueLabel={valueLabel} formatLabel={formatMonth} />}
            />
            <Bar dataKey="count" fill={T.series} radius={T.barRadiusVertical} maxBarSize={T.maxBarSize} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <DataTableSr
        caption={title}
        header={["", valueLabel]}
        rows={rows.map((r) => [formatMonth(r.month), r.count])}
      />
    </Panel>
  );
}
