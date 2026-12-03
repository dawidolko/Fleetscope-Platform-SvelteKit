<!--
  The Poland map: voivodeships coloured by one of four measures (first
  registrations in the latest month, per 1,000 inhabitants over twelve
  months, the change against the twelve months before, and cars per 1,000
  inhabitants), a panel for the selected voivodeship, its counties when the
  CEPiK API snapshot has them, and the full table. The measure and the
  voivodeship live in the address.
-->
<script lang="ts">
  import { scrollRegion } from '$lib/scroll-region';
  import { onMount } from 'svelte';
  import type { mapData } from '$lib/server/data';
  import { useI18n } from '$lib/context';
  import {
    formatChange,
    formatDate,
    formatMonth,
    formatNumber,
    formatPercent,
    monthName,
  } from '$lib/format';
  import { classify } from '$lib/classify';
  import { readInt, readParams, writeParams } from '$lib/url-state';
  import { axisStyle, tooltipStyle, GRID, type ChartColors } from '$lib/chart';
  import Seo from '$lib/components/Seo.svelte';
  import MapView from '$lib/components/MapView.svelte';
  import Legend from '$lib/components/Legend.svelte';
  import Chart from '$lib/components/Chart.svelte';
  import Change from '$lib/components/Change.svelte';
  import ShareLink from '$lib/components/ShareLink.svelte';
  import SourceNote from '$lib/components/SourceNote.svelte';
  import PageLayout from '$lib/components/PageLayout.svelte';
  import Pagination from '$lib/components/Pagination.svelte';
  import ApiNotice from '$lib/components/ApiNotice.svelte';
  import Carousel from '$lib/components/Carousel.svelte';

  let { data }: { data: ReturnType<typeof mapData> } = $props();
  const i18n = $derived(useI18n());
  const t = $derived(i18n.t);

  const METRICS = ['latest', 'per1000', 'change', 'cars'] as const;
  type Metric = (typeof METRICS)[number];
  let metric = $state<Metric>('per1000');
  let region = $state('14');
  let page = $state(1);
  let size = $state(10);
  let cpage = $state(1);
  let csize = $state(10);
  let ready = false;

  onMount(() => {
    const params = readParams();
    const m = params.get('metric');
    if (m && (METRICS as readonly string[]).includes(m)) metric = m as Metric;
    const r = params.get('region');
    if (r && data.voivodeships.some((v) => v.code === r)) region = r;
    page = readInt(params, 'page', 1);
    size = readInt(params, 'size', 10, [10, 25, 50]);
    cpage = readInt(params, 'cpage', 1);
    csize = readInt(params, 'csize', 10, [10, 25, 50]);
    ready = true;
  });

  $effect(() => {
    const values = {
      metric,
      region,
      page: String(page),
      size: String(size),
      cpage: String(cpage),
      csize: String(csize),
    };
    if (ready) {
      writeParams(values, {
        metric: 'per1000',
        region: '14',
        page: '1',
        size: '10',
        cpage: '1',
        csize: '10',
      });
    }
  });

  const sections = $derived([
    { id: 'map-view', label: t('pagenav.map') },
    { id: 'ranking-title', label: t('map.rankingTitle') },
    { id: 'counties-title', label: t('map.countiesNav') },
    { id: 'table-title', label: t('map.tableTitle') },
    { id: 'next-steps', label: t('home.nextTitle') },
  ]);

  type Row = (typeof data.voivodeships)[number];
  const valueOf = (row: Row, m: Metric) =>
    m === 'latest'
      ? row.latest
      : m === 'per1000'
        ? row.per1000
        : m === 'change'
          ? row.change
          : row.carsPer1000;
  const formatMetric = (m: Metric, value: number | null) =>
    value === null
      ? '–'
      : m === 'change'
        ? formatChange(i18n.locale, value)
        : m === 'per1000'
          ? formatNumber(i18n.locale, value, 1)
          : formatNumber(i18n.locale, value);

  const values = $derived(
    Object.fromEntries(data.voivodeships.map((v) => [v.code, valueOf(v, metric)])),
  );
  const classes = $derived(classify(Object.values(values)));
  const current = $derived(
    data.voivodeships.find((v) => v.code === region) ?? data.voivodeships[0],
  );
  const counties = $derived(data.counties.filter((c) => c.voivodeship === region));
  const names = $derived(Object.fromEntries(data.voivodeships.map((v) => [v.code, v.name])));
  const metricNote = $derived(
    metric === 'cars'
      ? t('map.metricNote.cars', { year: current.carsYear ?? '–' })
      : t(`map.metricNote.${metric}`, { month: formatMonth(i18n.locale, data.latestMonth) }),
  );

  const ranking = $derived(
    data.voivodeships
      .filter((v) => valueOf(v, metric) !== null)
      .sort((a, b) => (valueOf(b, metric) ?? 0) - (valueOf(a, metric) ?? 0)),
  );
  const best = (m: Metric) =>
    data.voivodeships.reduce((top, v) =>
      (valueOf(v, m) ?? -Infinity) > (valueOf(top, m) ?? -Infinity) ? v : top,
    );
  const total12 = $derived(data.voivodeships.reduce((sum, v) => sum + (v.last12 ?? 0), 0));
  const figures = $derived([
    {
      code: 'B',
      label: t('map.figTotal', { month: formatMonth(i18n.locale, data.latestMonth) }),
      value: formatNumber(i18n.locale, total12),
    },
    {
      label: t('map.figDensest', { name: best('per1000').name }),
      value: formatMetric('per1000', best('per1000').per1000),
    },
    {
      label: t('map.figRise', { name: best('change').name }),
      value: formatMetric('change', best('change').change),
    },
    {
      label: t('map.figCars', { name: best('cars').name }),
      value: formatMetric('cars', best('cars').carsPer1000),
    },
  ]);

  function pickRegion(code: string) {
    region = code;
    document.getElementById('map-view')?.scrollIntoView({
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
  }

  const buildTrend = (c: ChartColors) => ({
    grid: GRID,
    tooltip: tooltipStyle(c),
    xAxis: {
      type: 'category',
      data: current.trend.map((p) => {
        const [y, m] = p.month.split('-').map(Number);
        return `${monthName(i18n.locale, m, 'short')} ${String(y).slice(2)}`;
      }),
      ...axisStyle(c),
      splitLine: { show: false },
    },
    yAxis: { type: 'value', ...axisStyle(c) },
    series: [
      {
        type: 'line',
        name: t('map.trendSeries'),
        data: current.trend.map((p) => p.value),
        lineStyle: { color: c.accent, width: 2.5 },
        itemStyle: { color: c.accent },
        symbol: 'none',
        areaStyle: { color: c.accent, opacity: 0.12 },
      },
    ],
  });
</script>

<Seo
  id="map"
  title={t('map.title')}
  description={t('map.description')}
  jsonLd={[
    {
      '@context': 'https://schema.org',
      '@type': 'Dataset',
      name: t('map.datasetName'),
      description: t('map.description'),
      creator: { '@type': 'Organization', name: 'Ministerstwo Cyfryzacji (CEPiK)' },
      license: 'https://creativecommons.org/licenses/by/4.0/',
      spatialCoverage: 'Poland',
      temporalCoverage: `2014-01/${data.latestMonth}`,
      isBasedOn: 'https://dane.gov.pl/pl/dataset/487',
    },
  ]}
/>

<PageLayout
  {sections}
  current="map"
  stamp={t('common.stampCepik', {
    month: formatMonth(i18n.locale, data.stamps.cepik.period),
    date: formatDate(i18n.locale, data.stamps.cepik.fetchedAt),
  })}
  photo="page-map"
  position="50% 65%"
  title={t('map.h1')}
  lead={t('map.lead')}
  {figures}
>
  <div class="controls">
    <div class="segmented" role="group" aria-label={t('map.metricLabel')}>
      {#each METRICS as m (m)}
        <button
          type="button"
          class="button"
          aria-pressed={metric === m}
          onclick={() => (metric = m)}
        >
          {t(`map.metric.${m}`)}
        </button>
      {/each}
    </div>
    <label class="control">
      {t('map.regionLabel')}
      <select bind:value={region}>
        {#each data.voivodeships as v (v.code)}
          <option value={v.code}>{v.name}</option>
        {/each}
      </select>
    </label>
    <ShareLink />
  </div>
  <p class="metric-note">{metricNote}</p>

  <div class="layout" id="map-view">
    <div class="map-col">
      <MapView
        outline="/geo/poland-voivodeships.json"
        {values}
        {names}
        {classes}
        selected={region}
        onselect={(id) => (region = id)}
        format={(v) => formatMetric(metric, v)}
        label={t('map.mapLabel')}
        height={500}
      />
      <Legend {classes} format={(v) => formatMetric(metric, v)} />
    </div>

    <section class="panel bezel" aria-labelledby="panel-title" aria-live="polite">
      <h2 id="panel-title">{current.name}</h2>
      <dl class="figures">
        {#each METRICS as m (m)}
          <div class:active={metric === m}>
            <dt>{t(`map.metric.${m}`)}</dt>
            <dd class="num">
              {#if m === 'change'}
                <Change value={current.change} />
              {:else}
                {formatMetric(m, valueOf(current, m))}
              {/if}
            </dd>
          </div>
        {/each}
      </dl>
      <h3>{t('map.trendTitle')}</h3>
      <Chart build={buildTrend} label={t('map.trendChart', { name: current.name })} height={200} />
    </section>
  </div>

  <section class="ranking" aria-labelledby="ranking-title">
    <Carousel label={t('map.rankingTitle')} width="min(78%, 14.5rem)">
      {#snippet head()}
        <h2 id="ranking-title">{t('map.rankingTitle')}</h2>
        <p class="muted">{t('map.rankingIntro', { metric: t(`map.metric.${metric}`) })}</p>
      {/snippet}
      {#each ranking as v, index (v.code)}
        <li class="rank-card" class:active={v.code === region}>
          <span class="rank-top">
            <span class="rank-name">{v.name}</span>
            <span class="rank-no num" aria-hidden="true">{index + 1}</span>
          </span>
          <span class="rank-value num">
            {#if metric === 'change'}
              <Change value={v.change} />
            {:else}
              {formatMetric(metric, valueOf(v, metric))}
            {/if}
          </span>
          <span class="rank-meta">{t(`map.metric.${metric}`)}</span>
          <button
            type="button"
            class="button"
            aria-pressed={v.code === region}
            onclick={() => pickRegion(v.code)}
          >
            {t('map.rankingShow')}<span class="visually-hidden">: {v.name}</span>
          </button>
        </li>
      {/each}
    </Carousel>
  </section>

  <section class="counties" aria-labelledby="counties-title">
    <h2 id="counties-title">{t('map.countiesTitle', { name: current.name })}</h2>
    {#if counties.length}
      <p>{t('map.countiesText', { month: formatMonth(i18n.locale, data.countiesMonth) })}</p>
      <div class="table-scroll" use:scrollRegion={t('common.tableRegion')}>
        <table class="data">
          <thead>
            <tr>
              <th scope="col">{t('map.county')}</th>
              <th scope="col" class="n">{t('map.countyCars')}</th>
              <th scope="col">{t('map.countyMakes')}</th>
              <th scope="col" class="n">{t('map.countyElectric')}</th>
              <th scope="col" class="n">{t('map.countyYear')}</th>
            </tr>
          </thead>
          <tbody>
            {#each counties.slice((cpage - 1) * csize, cpage * csize) as c (c.county)}
              <tr>
                <th scope="row">{c.county}</th>
                <td class="n">{formatNumber(i18n.locale, c.total)}</td>
                <td>
                  {c.makes
                    .slice(0, 3)
                    .map(([make]) => make)
                    .join(', ')}
                </td>
                <td class="n">{formatPercent(i18n.locale, (c.fuel.electric ?? 0) / c.total)}</td>
                <td class="n">{formatNumber(i18n.locale, c.meanYear, 1)}</td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
      <Pagination
        total={counties.length}
        bind:page={cpage}
        bind:size={csize}
        label={t('pager.label')}
      />
    {:else}
      <ApiNotice status={data.stamps.api} what={t('map.countiesPending')} />
    {/if}
  </section>

  <section class="all" aria-labelledby="table-title">
    <h2 id="table-title">{t('map.tableTitle')}</h2>
    <p>{t('map.tableText')}</p>
    <div class="table-scroll" use:scrollRegion={t('common.tableRegion')}>
      <table class="data">
        <thead>
          <tr>
            <th scope="col">{t('map.voivodeship')}</th>
            {#each METRICS as m (m)}
              <th scope="col" class="n">{t(`map.metric.${m}`)}</th>
            {/each}
          </tr>
        </thead>
        <tbody>
          {#each data.voivodeships.slice((page - 1) * size, page * size) as v (v.code)}
            <tr aria-current={v.code === region ? 'true' : undefined}>
              <th scope="row">
                <button
                  type="button"
                  class="row-select"
                  aria-pressed={v.code === region}
                  onclick={() => (region = v.code)}
                >
                  {v.name}
                </button>
              </th>
              <td class="n">{formatMetric('latest', v.latest)}</td>
              <td class="n">{formatMetric('per1000', v.per1000)}</td>
              <td class="n">{formatMetric('change', v.change)}</td>
              <td class="n">{formatMetric('cars', v.carsPer1000)}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
    <Pagination total={data.voivodeships.length} bind:page bind:size label={t('pager.label')} />
  </section>

  <SourceNote
    sources={[
      {
        name: 'CEPiK (dane.gov.pl)',
        period: formatMonth(i18n.locale, data.stamps.cepik.period),
        fetchedAt: data.stamps.cepik.fetchedAt,
      },
      {
        name: 'Eurostat',
        period: current.carsYear ?? '–',
        fetchedAt: data.stamps.eurostat.fetchedAt,
      },
    ]}
  />
</PageLayout>

<style>
  .ranking {
    margin-top: 3rem;
  }

  .ranking h2 {
    margin: 0;
  }

  .muted {
    color: var(--ink-muted);
  }

  .rank-card {
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
    height: 100%;
    padding: 1rem 1.1rem 1.1rem;
    border: 1px solid var(--line);
    border-top: 3px solid var(--line);
    border-radius: var(--radius-bezel);
    background: var(--surface);
    box-shadow: var(--shadow);
  }

  .rank-card.active {
    border-top-color: var(--accent);
  }

  .rank-top {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 0.75rem;
  }

  .rank-no {
    flex: none;
    color: var(--ink-muted);
    font-size: var(--step-1);
    font-weight: 700;
  }

  .rank-name {
    font-family: var(--font-display);
    font-size: var(--step-1);
    font-weight: 600;
    line-height: 1.2;
  }

  .rank-value {
    font-size: var(--step-3);
    font-weight: 700;
    color: var(--accent-ink);
    line-height: 1.1;
  }

  .rank-meta {
    color: var(--ink-muted);
    font-size: var(--step--1);
  }

  .rank-card .button {
    margin-top: auto;
    align-self: flex-start;
  }

  .controls {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    gap: 1rem 1.5rem;
    margin: 1.5rem 0 0.5rem;
  }

  .metric-note {
    font-size: var(--step--1);
    color: var(--ink-muted);
  }

  .layout {
    display: grid;
    grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr);
    gap: 1.5rem;
    align-items: start;
  }

  .map-col {
    display: grid;
    gap: 0.75rem;
  }

  .panel {
    padding: 1.25rem 1.4rem;
  }

  .figures {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.75rem 1rem;
    margin: 0 0 1rem;
  }

  .figures div {
    padding-left: 0.6rem;
    border-left: 3px solid var(--line);
  }

  .figures div.active {
    border-left-color: var(--accent);
  }

  dt {
    font-size: var(--step--1);
    color: var(--ink-muted);
  }

  dd {
    margin: 0;
    font-size: var(--step-2);
    font-weight: 600;
    color: var(--accent-ink);
  }

  .counties,
  .all {
    margin-top: 3rem;
  }

  .row-select {
    background: none;
    border: 0;
    padding: 0.3rem 0;
    min-height: 32px;
    color: var(--accent-ink);
    text-decoration: underline;
    text-underline-offset: 0.18em;
    cursor: pointer;
    font: inherit;
    text-align: left;
  }

  .row-select[aria-pressed='true'] {
    color: var(--ink);
    font-weight: 600;
    text-decoration: none;
  }

  @media (max-width: 900px) {
    .layout {
      grid-template-columns: 1fr;
    }
  }
</style>
