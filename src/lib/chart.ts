/*
 * Shared pieces for ECharts options: the theme colours a chart receives and
 * the axis, grid and tooltip styling every chart on the site uses, so all
 * charts read as one instrument panel.
 */
export interface ChartColors {
  ink: string;
  muted: string;
  line: string;
  accent: string;
  red: string;
  charge: string;
  surface: string;
  series: string[];
}

export function axisStyle(c: ChartColors) {
  return {
    axisLine: { lineStyle: { color: c.line } },
    axisTick: { lineStyle: { color: c.line } },
    axisLabel: { color: c.muted, fontFamily: 'Public Sans, sans-serif', fontSize: 12 },
    splitLine: { lineStyle: { color: c.line, opacity: 0.45 } },
  };
}

export function tooltipStyle(c: ChartColors) {
  return {
    trigger: 'axis',
    backgroundColor: c.surface,
    borderColor: c.line,
    textStyle: { color: c.ink, fontFamily: 'Public Sans, sans-serif' },
  };
}

export function legendStyle(c: ChartColors) {
  return {
    top: 0,
    left: 0,
    textStyle: { color: c.ink, fontFamily: 'Public Sans, sans-serif' },
    itemWidth: 18,
    itemHeight: 10,
  };
}

export const GRID = { left: 8, right: 16, top: 40, bottom: 8, containLabel: true };
