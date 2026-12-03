<!--
  Months on the horizontal axis and one line per year, for the last four
  years of a monthly series, followed by the same figures as a table with the
  year's total. A year still in progress is totalled over its published
  months and says so.
-->
<script lang="ts">
  import { scrollRegion } from '$lib/scroll-region';
  import type { YearSeries } from '$lib/types';
  import { useI18n } from '$lib/context';
  import { formatNumber, monthName } from '$lib/format';
  import { axisStyle, legendStyle, tooltipStyle, GRID, type ChartColors } from '$lib/chart';
  import Chart from './Chart.svelte';

  let { series, label }: { series: YearSeries; label: string } = $props();
  const i18n = $derived(useI18n());
  const years = $derived(Object.keys(series).sort());
  const shown = $derived(years.slice(-4));
  const months = $derived(
    Array.from({ length: 12 }, (_, i) => monthName(i18n.locale, i + 1, 'short')),
  );
  const totals = $derived(
    years.map((year) => {
      const values = series[year];
      const published = values.filter((v) => v !== null) as number[];
      return {
        year,
        total: published.reduce((sum, v) => sum + v, 0),
        months: published.length,
      };
    }),
  );

  const build = (c: ChartColors) => ({
    grid: { ...GRID, top: 48 },
    tooltip: tooltipStyle(c),
    legend: { ...legendStyle(c), data: shown },
    xAxis: { type: 'category', data: months, ...axisStyle(c), splitLine: { show: false } },
    yAxis: { type: 'value', ...axisStyle(c) },
    series: shown.map((year, index) => {
      const latest = index === shown.length - 1;
      const color = latest ? c.accent : [c.muted, c.charge, c.ink][index % 3];
      return {
        type: 'line',
        name: year,
        data: series[year],
        connectNulls: false,
        symbol: latest ? 'circle' : 'none',
        symbolSize: 6,
        lineStyle: {
          color,
          width: latest ? 3 : 1.6,
          type: latest ? 'solid' : index === 0 ? 'dotted' : 'dashed',
        },
        itemStyle: { color },
      };
    }),
  });
</script>

<div class="bezel panel">
  <Chart {build} {label} height={320} />
</div>
<details class="data-table">
  <summary>{i18n.t('common.showTable')}</summary>
  <div class="table-scroll" use:scrollRegion={i18n.t('common.tableRegion')}>
    <table class="data">
      <caption>{label}</caption>
      <thead>
        <tr>
          <th scope="col">{i18n.t('common.year')}</th>
          {#each months as month (month)}
            <th scope="col" class="n">{month}</th>
          {/each}
          <th scope="col" class="n">{i18n.t('common.total')}</th>
        </tr>
      </thead>
      <tbody>
        {#each totals as row (row.year)}
          <tr>
            <th scope="row">{row.year}</th>
            {#each series[row.year] as value, index (index)}
              <td class="n">{formatNumber(i18n.locale, value)}</td>
            {/each}
            <td class="n">
              {formatNumber(i18n.locale, row.total)}{row.months < 12
                ? ` (${i18n.t('common.months', { count: row.months })})`
                : ''}
            </td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
</details>

<style>
  .panel {
    padding: 1rem;
  }
</style>
