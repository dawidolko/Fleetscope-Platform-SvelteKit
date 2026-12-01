<!--
  Europe side by side. Countries or NUTS 2 regions on one map, coloured by
  cars per 1,000 inhabitants or, for countries, by the fleet's battery
  electric, diesel and over-20-years shares and the battery electric share of
  new cars. The tables carry every figure with its year; the region table
  puts the regions of any two countries next to each other. Level, measure
  and countries live in the address.
-->
<script lang="ts">
  import { scrollRegion } from '$lib/scroll-region';
  import { onMount } from 'svelte';
  import type { europeData } from '$lib/server/data';
  import { useI18n } from '$lib/context';
  import { countryName, formatNumber, formatPercent } from '$lib/format';
  import { classify } from '$lib/classify';
  import { readParams, writeParams } from '$lib/url-state';
  import Seo from '$lib/components/Seo.svelte';
  import MapView from '$lib/components/MapView.svelte';
  import Legend from '$lib/components/Legend.svelte';
  import ShareLink from '$lib/components/ShareLink.svelte';
  import SourceNote from '$lib/components/SourceNote.svelte';

  let { data }: { data: ReturnType<typeof europeData> } = $props();
  const i18n = $derived(useI18n());
  const t = $derived(i18n.t);
  const name = (code: string) => countryName(i18n.locale, code, t('common.eu27'));

  const METRICS = ['per1000', 'bevShare', 'dieselShare', 'over20Share', 'newBevShare'] as const;
  type Metric = (typeof METRICS)[number];
  const LEVELS = ['countries', 'regions'] as const;
  type Level = (typeof LEVELS)[number];

  let level = $state<Level>('countries');
  let metric = $state<Metric>('per1000');
  let country = $state('PL');
  let compare = $state('DE');
  let ready = false;

  const regionCountries = $derived(
    [...new Set(data.regions.map((r) => r.country))].sort((a, b) => name(a).localeCompare(name(b))),
  );

  onMount(() => {
    const p = readParams();
    const l = p.get('level');
    if (l && (LEVELS as readonly string[]).includes(l)) level = l as Level;
    const m = p.get('metric');
    if (m && (METRICS as readonly string[]).includes(m)) metric = m as Metric;
    const c = p.get('country');
    if (c && regionCountries.includes(c)) country = c;
    const k = p.get('compare');
    if (k && regionCountries.includes(k)) compare = k;
    ready = true;
  });

  $effect(() => {
    const values = { level, metric, country, compare };
    if (ready)
      writeParams(values, { level: 'countries', metric: 'per1000', country: 'PL', compare: 'DE' });
  });

  const activeMetric = $derived(level === 'regions' ? 'per1000' : metric);
  const isShare = (m: Metric) => m !== 'per1000';
  const fmt = (m: Metric, v: number | null) =>
    v === null
      ? '–'
      : isShare(m)
        ? formatPercent(i18n.locale, v, m === 'bevShare' ? 2 : 1)
        : formatNumber(i18n.locale, v);

  const countryRows = $derived(data.countries.filter((c) => !c.code.startsWith('EU')));
  const euRow = $derived(data.countries.find((c) => c.code.startsWith('EU')));
  const values = $derived(
    level === 'countries'
      ? Object.fromEntries(countryRows.map((c) => [c.code, c[activeMetric]]))
      : Object.fromEntries(data.regions.map((r) => [r.code, r.per1000])),
  );
  const classes = $derived(classify(Object.values(values)));
  const ranked = $derived(
    [...countryRows].sort((a, b) => (b[activeMetric] ?? -1) - (a[activeMetric] ?? -1)),
  );
  const yearOf = (row: (typeof data.countries)[number], m: Metric) =>
    m === 'per1000'
      ? row.per1000Year
      : m === 'over20Share'
        ? row.ageYear
        : m === 'newBevShare'
          ? row.newYear
          : row.fleetYear;
  const regionsA = $derived(
    data.regions
      .filter((r) => r.country === country)
      .sort((a, b) => (b.per1000 ?? 0) - (a.per1000 ?? 0)),
  );
  const regionsB = $derived(
    data.regions
      .filter((r) => r.country === compare)
      .sort((a, b) => (b.per1000 ?? 0) - (a.per1000 ?? 0)),
  );
  const names = $derived(
    level === 'countries'
      ? Object.fromEntries(countryRows.map((c) => [c.code, name(c.code)]))
      : Object.fromEntries(data.regions.map((r) => [r.code, `${r.name} (${name(r.country)})`])),
  );
</script>

<Seo
  id="europe"
  title={t('eu.title')}
  description={t('eu.description')}
  jsonLd={[
    {
      '@context': 'https://schema.org',
      '@type': 'Dataset',
      name: t('eu.datasetName'),
      description: t('eu.description'),
      creator: { '@type': 'Organization', name: 'Eurostat' },
      isBasedOn: [
        'https://ec.europa.eu/eurostat/databrowser/view/road_eqs_carhab/default/table',
        'https://ec.europa.eu/eurostat/databrowser/view/tran_r_vehst/default/table',
      ],
      spatialCoverage: 'European Union and EFTA countries',
    },
  ]}
/>

<div class="wrap page">
  <h1>{t('eu.h1')}</h1>
  <p class="lead">{t('eu.lead')}</p>

  <div class="controls">
    <div class="segmented" role="group" aria-label={t('eu.levelLabel')}>
      {#each LEVELS as l (l)}
        <button type="button" class="button" aria-pressed={level === l} onclick={() => (level = l)}>
          {t(`eu.level.${l}`)}
        </button>
      {/each}
    </div>
    {#if level === 'countries'}
      <label class="control">
        {t('eu.metricLabel')}
        <select bind:value={metric}>
          {#each METRICS as m (m)}
            <option value={m}>{t(`eu.metric.${m}`)}</option>
          {/each}
        </select>
      </label>
    {:else}
      <p class="note">{t('eu.regionsNote')}</p>
    {/if}
    <ShareLink />
  </div>

  {#key level}
    <MapView
      outline={level === 'countries' ? '/geo/europe-countries.json' : '/geo/europe-regions.json'}
      {values}
      {names}
      {classes}
      selected={level === 'countries' ? country : null}
      onselect={level === 'countries' ? (id) => (country = id) : undefined}
      format={(v) => fmt(activeMetric, v)}
      label={t('eu.mapLabel')}
      height={520}
    />
  {/key}
  <div class="legend-row">
    <Legend {classes} format={(v) => fmt(activeMetric, v)} />
  </div>

  {#if level === 'countries'}
    <section aria-labelledby="eu-table">
      <h2 id="eu-table">{t('eu.tableTitle', { metric: t(`eu.metric.${activeMetric}`) })}</h2>
      <div class="table-scroll" use:scrollRegion={t('common.tableRegion')}>
        <table class="data">
          <thead>
            <tr>
              <th scope="col">{t('common.country')}</th>
              {#each METRICS as m (m)}
                <th scope="col" class="n" aria-sort={m === activeMetric ? 'descending' : undefined}>
                  {t(`eu.metric.${m}`)}
                </th>
              {/each}
            </tr>
          </thead>
          <tbody>
            {#if euRow}
              <tr class="eu">
                <th scope="row">{name(euRow.code)}</th>
                {#each METRICS as m (m)}
                  <td class="n">
                    {fmt(m, euRow[m])}<span class="year">{yearOf(euRow, m) ?? ''}</span>
                  </td>
                {/each}
              </tr>
            {/if}
            {#each ranked as row (row.code)}
              <tr aria-current={row.code === country ? 'true' : undefined}>
                <th scope="row">{name(row.code)}</th>
                {#each METRICS as m (m)}
                  <td class="n">
                    {fmt(m, row[m])}<span class="year">
                      {row[m] === null ? '' : (yearOf(row, m) ?? '')}
                    </span>
                  </td>
                {/each}
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
      <p class="note">{t('eu.tableNote')}</p>
    </section>
  {/if}

  <section aria-labelledby="eu-regions">
    <h2 id="eu-regions">{t('eu.regionsTitle')}</h2>
    <p>{t('eu.regionsText')}</p>
    <div class="pickers">
      <label class="control">
        {t('eu.countryA')}
        <select bind:value={country}>
          {#each regionCountries as code (code)}
            <option value={code}>{name(code)}</option>
          {/each}
        </select>
      </label>
      <label class="control">
        {t('eu.countryB')}
        <select bind:value={compare}>
          {#each regionCountries as code (code)}
            <option value={code}>{name(code)}</option>
          {/each}
        </select>
      </label>
    </div>
    <div class="pair">
      {#each [{ code: country, rows: regionsA }, { code: compare, rows: regionsB }] as side (side.code + side.rows.length)}
        <div class="table-scroll" use:scrollRegion={t('common.tableRegion')}>
          <table class="data">
            <caption>{name(side.code)}</caption>
            <thead>
              <tr>
                <th scope="col">{t('eu.region')}</th>
                <th scope="col" class="n">{t('eu.metric.per1000')}</th>
                <th scope="col" class="n">{t('eu.cars')}</th>
              </tr>
            </thead>
            <tbody>
              {#each side.rows as r (r.code)}
                <tr>
                  <th scope="row">{r.name}</th>
                  <td class="n">
                    {formatNumber(i18n.locale, r.per1000)}<span class="year">{r.year}</span>
                  </td>
                  <td class="n">{formatNumber(i18n.locale, r.cars)}</td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
      {/each}
    </div>
  </section>

  <SourceNote
    sources={[
      {
        name: 'Eurostat (road_eqs_carhab, road_eqs_carpda, road_eqs_carage, road_eqr_carpda, tran_r_vehst)',
        period: data.stamps.eurostat.period,
        fetchedAt: data.stamps.eurostat.fetchedAt,
      },
    ]}
  />
</div>

<style>
  .page {
    padding-top: 2.5rem;
  }

  .controls,
  .pickers {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    gap: 1rem 1.5rem;
    margin: 1.5rem 0;
  }

  .note {
    font-size: var(--step--1);
    color: var(--ink-muted);
    margin: 0;
  }

  .legend-row {
    margin: 0.75rem 0 0;
  }

  section {
    margin-top: 2.5rem;
  }

  .year {
    display: block;
    font-size: 0.75rem;
    color: var(--ink-muted);
  }

  tr.eu th,
  tr.eu td {
    border-bottom: 2px solid var(--amber);
  }

  .pair {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1.5rem;
  }

  @media (max-width: 760px) {
    .pair {
      grid-template-columns: 1fr;
    }
  }
</style>
