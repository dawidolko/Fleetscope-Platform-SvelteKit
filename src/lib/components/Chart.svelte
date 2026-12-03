<!--
  An Apache ECharts chart, loaded only in the browser and only the parts it
  uses (line and bar charts on a canvas). The option is built from the theme's
  colours and rebuilt when the theme changes. Charts are drawn without
  animation; each page puts the same figures in a table next to the chart,
  so the canvas is labelled as an image with a short summary.
-->
<script lang="ts">
  import { onMount } from 'svelte';
  import type { EChartsCoreOption } from 'echarts/core';
  import { readVar } from '$lib/classify';
  import type { ChartColors } from '$lib/chart';
  import { useI18n } from '$lib/context';
  import { formatNumber } from '$lib/format';

  let {
    build,
    label,
    height = 320,
  }: {
    build: (colors: ChartColors) => EChartsCoreOption;
    label: string;
    height?: number;
  } = $props();

  const i18n = $derived(useI18n());
  let container: HTMLDivElement | undefined = $state();
  let chart: { setOption: (o: EChartsCoreOption, n?: boolean) => void } | undefined;

  function colors(): ChartColors {
    const accent = readVar('--accent');
    const ink = readVar('--ink');
    const charge = readVar('--charge');
    const muted = readVar('--ink-muted');
    return {
      ink,
      muted,
      line: readVar('--line'),
      accent,
      red: readVar('--red'),
      charge,
      surface: readVar('--surface'),
      series: [accent, ink, charge, muted, readVar('--ramp-3'), readVar('--red')],
    };
  }

  function localAxes(axes: unknown) {
    const number = (v: number) => formatNumber(i18n.locale, v);
    const fix = (axis: Record<string, unknown>) => {
      if (axis.type !== 'value') return axis;
      const label = (axis.axisLabel ?? {}) as Record<string, unknown>;
      return label.formatter ? axis : { ...axis, axisLabel: { ...label, formatter: number } };
    };
    if (Array.isArray(axes)) return axes.map(fix);
    return axes && typeof axes === 'object' ? fix(axes as Record<string, unknown>) : axes;
  }

  function localTooltip(tooltip: unknown) {
    if (!tooltip || typeof tooltip !== 'object') return tooltip;
    const value = tooltip as Record<string, unknown>;
    if (value.valueFormatter) return value;
    return {
      ...value,
      valueFormatter: (v: number) => (typeof v === 'number' ? formatNumber(i18n.locale, v) : v),
    };
  }

  function render() {
    if (!chart) return;
    const c = colors();
    const option = build(c) as Record<string, unknown>;
    if (option.xAxis) option.xAxis = localAxes(option.xAxis);
    if (option.yAxis) option.yAxis = localAxes(option.yAxis);
    if (option.tooltip) option.tooltip = localTooltip(option.tooltip);
    chart.setOption(
      {
        animation: false,
        textStyle: { fontFamily: 'Public Sans, sans-serif', color: c.ink },
        aria: { enabled: true, label: { description: label } },
        ...option,
      },
      true,
    );
  }

  $effect(() => {
    void build;
    render();
  });

  onMount(() => {
    let disposed = false;
    let cleanup = () => {};
    (async () => {
      const [core, charts, components, renderers] = await Promise.all([
        import('echarts/core'),
        import('echarts/charts'),
        import('echarts/components'),
        import('echarts/renderers'),
      ]);
      if (disposed || !container) return;
      core.use([
        charts.LineChart,
        charts.BarChart,
        components.GridComponent,
        components.TooltipComponent,
        components.LegendComponent,
        components.AriaComponent,
        renderers.CanvasRenderer,
      ]);
      const instance = core.init(container, undefined, { renderer: 'canvas' });
      chart = instance;
      render();
      const resize = new ResizeObserver(() => instance.resize());
      resize.observe(container);
      const observer = new MutationObserver(() => render());
      observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme', 'class'],
      });
      cleanup = () => {
        resize.disconnect();
        observer.disconnect();
        instance.dispose();
      };
    })();
    return () => {
      disposed = true;
      cleanup();
    };
  });
</script>

<div
  class="chart"
  style={`height: ${height}px`}
  bind:this={container}
  role="img"
  aria-label={label}
></div>

<style>
  .chart {
    width: 100%;
  }
</style>
