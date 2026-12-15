/**
 * Chart styling tokens (CSS variables from globals.css). Dashboard charts are single-series
 * magnitude charts, so they use one brand hue; categorical palettes arrive with charts
 * that need them.
 */
export const CHART_TOKENS = {
  series: "var(--sky)",
  grid: "var(--border-light)",
  axis: "var(--muted-foreground)",
  cursor: "var(--muted)",
  barRadiusVertical: [4, 4, 0, 0] as [number, number, number, number],
  barRadiusHorizontal: [0, 4, 4, 0] as [number, number, number, number],
  maxBarSize: 28,
  lineWidth: 2,
  dotRadius: 4,
  activeDotRadius: 5,
  axisFontSize: 12,
  height: 260,
  categoryAxisWidth: 132,
} as const;
