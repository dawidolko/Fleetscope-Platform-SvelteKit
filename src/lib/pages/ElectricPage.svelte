<!--
  The electric curve. For a chosen country (Poland by default) it reads from
  Eurostat the new battery electric and plug-in hybrid cars year by year,
  their share of all new cars and of the whole fleet, and ranks the EU and
  EFTA countries by the latest battery electric share. The Polish regions come
  from the latest month of the CEPiK API snapshot.
-->
<script lang="ts">
  import { scrollRegion } from '$lib/scroll-region';
  import { onMount } from 'svelte';
  import type { electricData } from '$lib/server/data';
  import { useI18n } from '$lib/context';
  import { countryName, formatDate, formatMonth, formatNumber, formatPercent } from '$lib/format';
  import { pathFor } from '$lib/routes';
  import { readInt, readParams, writeParams } from '$lib/url-state';
  import { axisStyle, legendStyle, tooltipStyle, GRID, type ChartColors } from '$lib/chart';
  import Seo from '$lib/components/Seo.svelte';
  import Dial from '$lib/components/Dial.svelte';
  import Readout from '$lib/components/Readout.svelte';
  import Chart from '$lib/components/Chart.svelte';
  import ShareLink from '$lib/components/ShareLink.svelte';
  import SourceNote from '$lib/components/SourceNote.svelte';
  import PageLayout from '$lib/components/PageLayout.svelte';
  import Pagination from '$lib/components/Pagination.svelte';

  import ApiNotice from '$lib/components/ApiNotice.svelte';
  import Carousel from '$lib/components/Carousel.svelte';

  let { data }: { data: ReturnType<typeof electricData> } = $props();
  const i18n = $derived(useI18n());
  const t = $derived(i18n.t);
  const name = (code: string) => countryName(i18n.locale, code, t('common.eu27'));

  let country = $state('PL');
  let page = $state(1);
  let size = $state(10);
  let ready = false;

  onMount(() => {
    const c = readParams().get('country');
    if (c && data.countries.some((x) => x.code === c)) country = c;
    page = readInt(readParams(), 'page', 1);
    size = readInt(readParams(), 'size', 10, [10, 25, 50]);
    ready = true;
  });

  $effect(() => {
    const values = { country, page: String(page), size: String(size) };
    if (ready) writeParams(values, { country: 'PL', page: '1', size: '10' });
  });

  const sorted = $derived(
    [...data.countries].sort((a, b) =>
      a.code.startsWith('EU')
        ? -1
        : b.code.startsWith('EU')
          ? 1
          : name(a.code).localeCompare(name(b.code)),
    ),
  );
  const current = $derived(data.countries.find((c) => c.code === country) ?? data.countries[0]);
  const eu = $derived(data.countries.find((c) => c.code === 'EU27_2020'));
  const withTotals = $derived(current.years.filter((row) => row.total));
  const latest = $derived(withTotals.at(-1));
  const plugShare = (
    row: { total: number | null; bev: number | null; phev: number | null } | undefined,
  ) =>
    row && row.total && (row.bev !== null || row.phev !== null)
      ? ((row.bev ?? 0) + (row.phev ?? 0)) / row.total
      : null;
  const euLatest = $derived(eu?.years.find((row) => row.year === latest?.year));
  const share = $derived(plugShare(latest));
  const euShare = $derived(plugShare(euLatest));
  const dialMax = $derived(
    Math.max(0.2, Math.min(1, Math.ceil(Math.max(share ?? 0, euShare ?? 0) * 1.3 * 10) / 10)),
  );
  const fleetRow = $derived([...current.years].reverse().find((row) => row.fleet));

  const ranking = $derived(
    data.countries
      .map((c) => {
        const row = [...c.years].reverse().find((r) => r.total && r.bev !== null);
        return {
          code: c.code,
          year: row?.year ?? null,
          share: row ? (row.bev as number) / (row.total as number) : null,
        };
      })
      .filter((r) => r.share !== null)
      .sort((a, b) => (b.share as number) - (a.share as number)),
  );
  const maxShare = $derived(Math.max(...ranking.map((r) => r.share as number), 0.01));

  const poland = $derived(data.countries.find((c) => c.code === 'PL'));
  const plLatest = $derived(poland?.years.filter((row) => row.total).at(-1));
  const plRank = $derived(ranking.findIndex((r) => r.code === 'PL') + 1);
  const euPlLatest = $derived(eu?.years.find((row) => row.year === plLatest?.year));
  const figures = $derived([
    {
      code: 'P.3',
      label: t('ev.figShare', { year: plLatest?.year ?? '–' }),
      value: formatPercent(i18n.locale, plugShare(plLatest)),
      detail: t('home.dialReference', {
        value: formatPercent(i18n.locale, plugShare(euPlLatest)),
      }),
    },
    {
      code: 'P.3',
      label: t('ev.figBev', { year: plLatest?.year ?? '–' }),
      value: formatNumber(i18n.locale, plLatest?.bev),
    },
    {
      code: 'P.3',
      label: t('ev.figPhev', { year: plLatest?.year ?? '–' }),
      value: formatNumber(i18n.locale, plLatest?.phev),
    },
    {
      label: t('ev.figRank', { total: ranking.length }),
      value: plRank > 0 ? `${plRank}${i18n.locale === 'pl' ? '.' : ''}` : '–',
    },
  ]);
  const timeline = $derived([...withTotals].reverse());

  const buildNew = (c: ChartColors) => ({
    grid: { ...GRID, top: 48 },
    tooltip: tooltipStyle(c),
    legend: { ...legendStyle(c) },
    xAxis: {
      type: 'category',
      data: withTotals.map((r) => r.year),
      ...axisStyle(c),
      splitLine: { show: false },
    },
    yAxis: [
      { type: 'value', ...axisStyle(c) },
      {
        type: 'value',
        ...axisStyle(c),
        splitLine: { show: false },
        axisLabel: {
          ...axisStyle(c).axisLabel,
          formatter: (v: number) => formatPercent(i18n.locale, v, 0),
        },
      },
    ],
    series: [
      {
        type: 'bar',
        stack: 'plug',
        name: t('ev.bev'),
        data: withTotals.map((r) => r.bev),
        itemStyle: { color: c.charge },
      },
      {
        type: 'bar',
        stack: 'plug',
        name: t('ev.phev'),
        data: withTotals.map((r) => r.phev),
        itemStyle: { color: c.accent },
      },
      {
        type: 'line',
        yAxisIndex: 1,
        name: t('ev.shareNew'),
        data: withTotals.map((r) => plugShare(r)),
        lineStyle: { color: c.ink, width: 2 },
        itemStyle: { color: c.ink },
        tooltip: { valueFormatter: (v: number) => formatPercent(i18n.locale, v) },
      },
    ],
  });

  const fleetRows = $derived(current.years.filter((row) => row.fleet));
  const buildFleet = (c: ChartColors) => ({
    grid: { ...GRID, top: 48 },
    tooltip: {
      ...tooltipStyle(c),
      valueFormatter: (v: number) => formatPercent(i18n.locale, v, 2),
    },
    legend: { ...legendStyle(c) },
    xAxis: {
      type: 'category',
      data: fleetRows.map((r) => r.year),
      ...axisStyle(c),
      splitLine: { show: false },
    },
    yAxis: {
      type: 'value',
      ...axisStyle(c),
      axisLabel: {
        ...axisStyle(c).axisLabel,
        formatter: (v: number) => formatPercent(i18n.locale, v, 1),
      },
    },
    series: [
      {
        type: 'line',
        name: t('ev.bev'),
        data: fleetRows.map((r) => (r.fleetBev !== null && r.fleet ? r.fleetBev / r.fleet : null)),
        lineStyle: { color: c.charge, width: 2.5 },
        itemStyle: { color: c.charge },
      },
      {
        type: 'line',
        name: t('ev.phev'),
        data: fleetRows.map((r) =>
          r.fleetPhev !== null && r.fleet ? r.fleetPhev / r.fleet : null,
        ),
        lineStyle: { color: c.accent, width: 2.5, type: 'dashed' },
        itemStyle: { color: c.accent },
      },
    ],
  });
  const sections = $derived([
    { id: 'ev-years', label: t('ev.yearsNav') },
    { id: 'ev-new', label: t('ev.newNav') },
    { id: 'ev-fleet', label: t('ev.fleetNav') },
    { id: 'ev-rank', label: t('ev.rankTitle') },
    { id: 'ev-monthly', label: t('ev.monthlyTitle') },
    { id: 'next-steps', label: t('home.nextTitle') },
  ]);
</script>

<Seo
  id="electric"
  title={t('ev.title')}
  description={t('ev.description')}
  jsonLd={[
    {
      '@context': 'https://schema.org',
      '@type': 'Dataset',
      name: t('ev.datasetName'),
      description: t('ev.description'),
      creator: { '@type': 'Organization', name: 'Eurostat' },
      isBasedOn: [
        'https://ec.europa.eu/eurostat/databrowser/view/road_eqr_carpda/default/table',
        'https://ec.europa.eu/eurostat/databrowser/view/road_eqs_carpda/default/table',
      ],
      spatialCoverage: 'European Union and EFTA countries',
    },
  ]}
/>

<PageLayout
  {sections}
  current="electric"
  stamp={t('common.stampEurostat', {
    period: data.stamps.eurostat.period,
    date: formatDate(i18n.locale, data.stamps.eurostat.fetchedAt),
  })}
  photo="page-electric"
  position="50% 60%"
  title={t('ev.h1')}
  lead={t('ev.lead')}
  {figures}
>
  <div class="controls">
    <label class="control">
      {t('common.country')}
      <select bind:value={country}>
        {#each sorted as c (c.code)}
          <option value={c.code}>{name(c.code)}</option>
        {/each}
      </select>
    </label>
    <ShareLink />
  </div>

  <section class="top" aria-labelledby="ev-now">
    <h2 id="ev-now" class="visually-hidden">{t('ev.nowTitle', { country: name(country) })}</h2>
    {#if latest && share !== null}
      <Dial
        value={share}
        max={dialMax}
        reference={country === 'EU27_2020' ? null : euShare}
        readout={formatPercent(i18n.locale, share)}
        caption={t('ev.dialCaption', { country: name(country), year: latest.year })}
        referenceLabel={t('home.dialReference', { value: formatPercent(i18n.locale, euShare) })}
        ticks={Math.round(dialMax * 10)}
        tickFormat={(v) => formatPercent(i18n.locale, v, 0)}
      />
    {/if}
    <div class="readouts bezel">
      <Readout
        label={t('ev.bevNew', { year: latest?.year ?? '–' })}
        value={formatNumber(i18n.locale, latest?.bev)}
      />
      <Readout
        label={t('ev.phevNew', { year: latest?.year ?? '–' })}
        value={formatNumber(i18n.locale, latest?.phev)}
      />
      <Readout
        label={t('ev.hevNew', { year: latest?.year ?? '–' })}
        value={formatNumber(i18n.locale, latest?.hev)}
      />
      <Readout
        label={t('ev.fleetBev', { year: fleetRow?.year ?? '–' })}
        value={formatPercent(
          i18n.locale,
          fleetRow && fleetRow.fleetBev !== null && fleetRow.fleet
            ? fleetRow.fleetBev / fleetRow.fleet
            : null,
          2,
        )}
      />
    </div>
  </section>

  <section aria-labelledby="ev-years">
    <Carousel label={t('ev.yearsTitle', { country: name(country) })} width="min(72%, 13.5rem)">
      {#snippet head()}
        <h2 id="ev-years">{t('ev.yearsTitle', { country: name(country) })}</h2>
        <p class="muted">{t('ev.yearsIntro')}</p>
      {/snippet}
      {#each timeline as row (row.year)}
        <li class="year-card">
          <span class="year num">{row.year}</span>
          <span class="year-share num">{formatPercent(i18n.locale, plugShare(row))}</span>
          <span class="year-meta">{t('ev.yearsShare')}</span>
          <dl>
            <div>
              <dt>{t('ev.bev')}</dt>
              <dd class="num">{formatNumber(i18n.locale, row.bev)}</dd>
            </div>
            <div>
              <dt>{t('ev.phev')}</dt>
              <dd class="num">{formatNumber(i18n.locale, row.phev)}</dd>
            </div>
          </dl>
        </li>
      {/each}
    </Carousel>
  </section>

  <section aria-labelledby="ev-new">
    <h2 id="ev-new">{t('ev.newTitle', { country: name(country) })}</h2>
    <div class="bezel panel">
      <Chart build={buildNew} label={t('ev.newChart', { country: name(country) })} height={340} />
    </div>
    <details class="data-table">
      <summary>{t('common.showTable')}</summary>
      <div class="table-scroll" use:scrollRegion={t('common.tableRegion')}>
        <table class="data">
          <caption>{t('ev.newTitle', { country: name(country) })}</caption>
          <thead>
            <tr>
              <th scope="col">{t('common.year')}</th>
              <th scope="col" class="n">{t('ev.allNew')}</th>
              <th scope="col" class="n">{t('ev.bev')}</th>
              <th scope="col" class="n">{t('ev.phev')}</th>
              <th scope="col" class="n">{t('ev.hev')}</th>
              <th scope="col" class="n">{t('ev.shareNew')}</th>
            </tr>
          </thead>
          <tbody>
            {#each withTotals as row (row.year)}
              <tr>
                <th scope="row">{row.year}</th>
                <td class="n">{formatNumber(i18n.locale, row.total)}</td>
                <td class="n">{formatNumber(i18n.locale, row.bev)}</td>
                <td class="n">{formatNumber(i18n.locale, row.phev)}</td>
                <td class="n">{formatNumber(i18n.locale, row.hev)}</td>
                <td class="n">{formatPercent(i18n.locale, plugShare(row))}</td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    </details>
  </section>

  <section aria-labelledby="ev-fleet">
    <h2 id="ev-fleet">{t('ev.fleetTitle', { country: name(country) })}</h2>
    <p>{t('ev.fleetText')}</p>
    <div class="bezel panel">
      <Chart
        build={buildFleet}
        label={t('ev.fleetChart', { country: name(country) })}
        height={300}
      />
    </div>
    <details class="data-table">
      <summary>{t('common.showTable')}</summary>
      <div class="table-scroll" use:scrollRegion={t('common.tableRegion')}>
        <table class="data">
          <caption>{t('ev.fleetTitle', { country: name(country) })}</caption>
          <thead>
            <tr>
              <th scope="col">{t('common.year')}</th>
              <th scope="col" class="n">{t('ev.fleetAll')}</th>
              <th scope="col" class="n">{t('ev.bev')}</th>
              <th scope="col" class="n">{t('ev.phev')}</th>
            </tr>
          </thead>
          <tbody>
            {#each fleetRows as row (row.year)}
              <tr>
                <th scope="row">{row.year}</th>
                <td class="n">{formatNumber(i18n.locale, row.fleet)}</td>
                <td class="n">{formatNumber(i18n.locale, row.fleetBev)}</td>
                <td class="n">{formatNumber(i18n.locale, row.fleetPhev)}</td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    </details>
  </section>

  <section aria-labelledby="ev-rank">
    <h2 id="ev-rank">{t('ev.rankTitle')}</h2>
    <p>{t('ev.rankText')}</p>
    <div class="table-scroll" use:scrollRegion={t('common.tableRegion')}>
      <table class="data rank">
        <thead>
          <tr>
            <th scope="col">{t('common.country')}</th>
            <th scope="col" class="n">{t('ev.bevShare')}</th>
            <th scope="col" class="n">{t('common.year')}</th>
            <th scope="col"><span class="visually-hidden">{t('ev.bar')}</span></th>
          </tr>
        </thead>
        <tbody>
          {#each ranking.slice((page - 1) * size, page * size) as row (row.code)}
            <tr aria-current={row.code === country ? 'true' : undefined}>
              <th scope="row">{name(row.code)}</th>
              <td class="n">{formatPercent(i18n.locale, row.share)}</td>
              <td class="n">{row.year}</td>
              <td class="bar-cell" aria-hidden="true">
                <span class="bar" style={`width: ${((row.share as number) / maxShare) * 100}%`}
                ></span>
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
    <Pagination total={ranking.length} bind:page bind:size label={t('pager.label')} />
  </section>

  <section aria-labelledby="ev-monthly">
    <h2 id="ev-monthly">{t('ev.monthlyTitle')}</h2>
    {#if data.regions.rows.length}
      <p>
        {t('ev.monthlyText', { month: formatMonth(i18n.locale, data.regions.month) })}
        <a href={`${pathFor('map', i18n.locale)}?cmetric=electric#counties-title`}>
          {t('ev.monthlyMap')}
        </a>
      </p>
      <div class="table-scroll" use:scrollRegion={t('common.tableRegion')}>
        <table class="data rank regions">
          <thead>
            <tr>
              <th scope="col">{t('map.voivodeship')}</th>
              <th scope="col" class="n">{t('ev.monthlyShare')}</th>
              <th scope="col" class="n">{t('ev.monthlyElectric')}</th>
              <th scope="col" class="n">{t('ev.monthlyCars')}</th>
              <th scope="col"><span class="visually-hidden">{t('ev.bar')}</span></th>
            </tr>
          </thead>
          <tbody>
            {#each data.regions.rows as row (row.code)}
              <tr>
                <th scope="row">{row.name}</th>
                <td class="n">{formatPercent(i18n.locale, row.share)}</td>
                <td class="n">{formatNumber(i18n.locale, row.electric)}</td>
                <td class="n">{formatNumber(i18n.locale, row.total)}</td>
                <td class="bar-cell" aria-hidden="true">
                  <span
                    class="bar"
                    style={`width: ${(row.share / data.regions.rows[0].share) * 100}%`}
                  ></span>
                </td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    {:else}
      <ApiNotice status={data.stamps.api} what={t('ev.monthlyPending')} />
    {/if}
  </section>

  <SourceNote
    sources={[
      {
        name: 'Eurostat (road_eqr_carpda, road_eqs_carpda)',
        period: latest?.year ?? '–',
        fetchedAt: data.stamps.eurostat.fetchedAt,
      },
      ...(data.regions.month && data.stamps.api.lastSuccess
        ? [
            {
              name: t('src.apiTitle'),
              period: formatMonth(i18n.locale, data.regions.month),
              fetchedAt: data.stamps.api.lastSuccess,
            },
          ]
        : []),
    ]}
  />
</PageLayout>

<style>
  .muted {
    color: var(--ink-muted);
  }

  .year-card {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    height: 100%;
    padding: 1rem 1.1rem;
    border: 1px solid var(--line);
    border-top: 3px solid var(--charge);
    border-radius: var(--radius-bezel);
    background: var(--surface);
    box-shadow: var(--shadow);
  }

  .year {
    font-size: var(--step-1);
    font-weight: 600;
    color: var(--ink-muted);
  }

  .year-share {
    font-size: var(--step-3);
    font-weight: 700;
    color: var(--charge);
    line-height: 1.1;
  }

  .year-meta {
    color: var(--ink-muted);
    font-size: var(--step--1);
  }

  .year-card dl {
    display: grid;
    gap: 0.35rem;
    margin: 0.6rem 0 0;
    padding-top: 0.6rem;
    border-top: 1px solid var(--line);
  }

  .year-card dl div {
    display: flex;
    justify-content: space-between;
    gap: 0.5rem;
    font-size: var(--step--1);
  }

  .year-card dt {
    color: var(--ink-muted);
  }

  .year-card dd {
    margin: 0;
    font-weight: 600;
  }

  .controls {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    gap: 1rem 1.5rem;
    margin: 1.5rem 0;
  }

  .top {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 2rem;
    align-items: center;
  }

  .readouts {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1.5rem;
    padding: 1.5rem;
  }

  section {
    margin-top: 2.5rem;
  }

  .panel {
    padding: 1rem;
  }

  .bar-cell {
    width: 40%;
    min-width: 120px;
  }

  .bar {
    display: block;
    height: 10px;
    border-radius: 5px;
    background: var(--charge);
  }

  @media (max-width: 860px) {
    .top {
      grid-template-columns: minmax(0, 1fr);
      justify-items: center;
    }

    .readouts {
      width: 100%;
    }
  }
</style>
