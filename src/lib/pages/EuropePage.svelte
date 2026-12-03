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
  import { countryName, formatDate, formatNumber, formatPercent } from '$lib/format';
  import { classify } from '$lib/classify';
  import { readParams, writeParams } from '$lib/url-state';
  import Seo from '$lib/components/Seo.svelte';
  import MapView from '$lib/components/MapView.svelte';
  import Legend from '$lib/components/Legend.svelte';
  import ShareLink from '$lib/components/ShareLink.svelte';
  import SourceNote from '$lib/components/SourceNote.svelte';
  import PageLayout from '$lib/components/PageLayout.svelte';
  import Pagination from '$lib/components/Pagination.svelte';
  import Carousel from '$lib/components/Carousel.svelte';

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
  let page = $state(1);
  let size = $state(10);
  let rpage = $state(1);
  let rsize = $state(10);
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
    const num = (key: string, fallback: number, allowed?: number[]) => {
      const n = Number(p.get(key));
      return Number.isInteger(n) && n >= 1 && (!allowed || allowed.includes(n)) ? n : fallback;
    };
    page = num('page', 1);
    size = num('size', 10, [10, 25, 50]);
    rpage = num('rpage', 1);
    rsize = num('rsize', 10, [10, 25, 50]);
    ready = true;
  });

  $effect(() => {
    const values = {
      level,
      metric,
      country,
      compare,
      page: String(page),
      size: String(size),
      rpage: String(rpage),
      rsize: String(rsize),
    };
    if (ready)
      writeParams(values, {
        level: 'countries',
        metric: 'per1000',
        country: 'PL',
        compare: 'DE',
        page: '1',
        size: '10',
        rpage: '1',
        rsize: '10',
      });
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
  const selectedRow = $derived(countryRows.find((c) => c.code === country));
  const rank = $derived(ranked.findIndex((c) => c.code === country) + 1);
  const pagedRanked = $derived(ranked.slice((page - 1) * size, page * size));
  const pl = $derived(countryRows.find((c) => c.code === 'PL'));
  const plRank = (m: Metric) =>
    [...countryRows]
      .filter((c) => c[m] !== null)
      .sort((a, b) => (b[m] ?? -1) - (a[m] ?? -1))
      .findIndex((c) => c.code === 'PL') + 1;
  const figures = $derived([
    {
      label: t('eu.figPer1000', { year: pl?.per1000Year ?? '–' }),
      value: fmt('per1000', pl?.per1000 ?? null),
      detail: t('eu.figEu', { value: fmt('per1000', euRow?.per1000 ?? null) }),
    },
    {
      label: t('eu.figRank', { total: countryRows.filter((c) => c.per1000 !== null).length }),
      value: plRank('per1000') ? `${plRank('per1000')}${i18n.locale === 'pl' ? '.' : ''}` : '–',
    },
    {
      code: 'B',
      label: t('eu.figOld', { year: pl?.ageYear ?? '–' }),
      value: fmt('over20Share', pl?.over20Share ?? null),
    },
    {
      code: 'P.3',
      label: t('eu.figNewBev', { year: pl?.newYear ?? '–' }),
      value: fmt('newBevShare', pl?.newBevShare ?? null),
    },
  ]);
  const leaders = $derived(ranked.filter((c) => c[activeMetric] !== null).slice(0, 12));

  function pickCountry(code: string) {
    level = 'countries';
    country = code;
    document.getElementById('eu-map')?.scrollIntoView({
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
  }

  const sections = $derived([
    { id: 'eu-map', label: t('pagenav.map') },
    { id: 'eu-leaders', label: t('eu.leadersNav') },
    ...(level === 'countries' ? [{ id: 'eu-table', label: t('pagenav.table') }] : []),
    { id: 'eu-regions', label: t('eu.regionsTitle') },
    { id: 'next-steps', label: t('home.nextTitle') },
  ]);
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
  const regionRows = $derived(Math.max(regionsA.length, regionsB.length));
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

<PageLayout
  {sections}
  current="europe"
  stamp={t('common.stampEurostat', {
    period: data.stamps.eurostat.period,
    date: formatDate(i18n.locale, data.stamps.eurostat.fetchedAt),
  })}
  photo="page-europe"
  position="50% 70%"
  title={t('eu.h1')}
  lead={t('eu.lead')}
  {figures}
>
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

  <section id="eu-map" class="stage" aria-labelledby="eu-map-title">
    <h2 id="eu-map-title" class="visually-hidden">{t('eu.mapLabel')}</h2>
    <div class="stage-map">
      {#key level}
        <MapView
          outline={level === 'countries'
            ? '/geo/europe-countries.json'
            : '/geo/europe-regions.json'}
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
    </div>
    <aside class="panel bezel" aria-live="polite" aria-labelledby="eu-panel-title">
      {#if level === 'countries' && selectedRow}
        <h3 id="eu-panel-title">{name(country)}</h3>
        <p class="rank">
          {t('eu.panelRank', {
            rank,
            total: ranked.length,
            metric: t(`eu.metric.${activeMetric}`),
          })}
        </p>
        <dl>
          {#each METRICS as m (m)}
            <dt>{t(`eu.metric.${m}`)}</dt>
            <dd>
              {fmt(m, selectedRow[m])}<span class="year">
                {selectedRow[m] === null ? '' : (yearOf(selectedRow, m) ?? '')}
              </span>
            </dd>
          {/each}
        </dl>
      {:else}
        <h3 id="eu-panel-title">{t('eu.panelTitle')}</h3>
        <p>{t('eu.panelHint')}</p>
      {/if}
    </aside>
  </section>

  <section class="leaders" aria-labelledby="eu-leaders">
    <Carousel
      label={t('eu.leadersTitle', { metric: t(`eu.metric.${activeMetric}`) })}
      width="min(76%, 14rem)"
    >
      {#snippet head()}
        <h2 id="eu-leaders">{t('eu.leadersTitle', { metric: t(`eu.metric.${activeMetric}`) })}</h2>
        <p class="muted">{t('eu.leadersIntro')}</p>
      {/snippet}
      {#each leaders as row, index (row.code)}
        <li class="leader" class:active={level === 'countries' && row.code === country}>
          <span class="leader-top">
            <span class="leader-name">{name(row.code)}</span>
            <span class="leader-no num" aria-hidden="true">{index + 1}</span>
          </span>
          <span class="leader-value num">{fmt(activeMetric, row[activeMetric])}</span>
          <span class="leader-meta">
            {t(`eu.metric.${activeMetric}`)}, {yearOf(row, activeMetric) ?? '–'}
          </span>
          <button type="button" class="button" onclick={() => pickCountry(row.code)}>
            {t('eu.leadersShow')}<span class="visually-hidden">: {name(row.code)}</span>
          </button>
        </li>
      {/each}
    </Carousel>
  </section>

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
            {#each pagedRanked as row (row.code)}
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
      <Pagination total={ranked.length} bind:page bind:size label={t('pager.label')} />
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
              {#each side.rows.slice((rpage - 1) * rsize, rpage * rsize) as r (r.code)}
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
    <Pagination total={regionRows} bind:page={rpage} bind:size={rsize} label={t('pager.label')} />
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
</PageLayout>

<style>
  .leaders {
    margin-top: 3rem;
  }

  .leaders h2 {
    margin: 0;
  }

  .muted {
    color: var(--ink-muted);
  }

  .leader {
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

  .leader.active {
    border-top-color: var(--accent);
  }

  .leader-top {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 0.75rem;
  }

  .leader-no {
    flex: none;
    color: var(--ink-muted);
    font-size: var(--step-1);
    font-weight: 700;
  }

  .leader-name {
    font-family: var(--font-display);
    font-size: var(--step-1);
    font-weight: 600;
    line-height: 1.2;
  }

  .leader-value {
    font-size: var(--step-3);
    font-weight: 700;
    color: var(--accent-ink);
    line-height: 1.1;
  }

  .leader-meta {
    color: var(--ink-muted);
    font-size: var(--step--1);
  }

  .leader .button {
    margin-top: auto;
    align-self: flex-start;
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
    border-bottom: 2px solid var(--accent);
  }

  .stage {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 17rem;
    gap: 1.5rem;
    align-items: start;
  }

  .stage-map {
    min-width: 0;
  }

  .panel {
    padding: 1.25rem;
    position: sticky;
    top: 1rem;
  }

  .panel h3 {
    margin-top: 0;
  }

  .rank {
    color: var(--ink-muted);
    font-size: var(--step--1);
  }

  dl {
    margin: 0;
    display: grid;
    gap: 0.5rem;
  }

  dt {
    color: var(--ink-muted);
    font-size: var(--step--1);
  }

  dd {
    margin: 0;
    font-family: var(--font-body);
    font-variant-numeric: tabular-nums;
    font-size: var(--step-1);
    font-weight: 600;
  }

  @media (max-width: 900px) {
    .stage {
      grid-template-columns: minmax(0, 1fr);
    }

    .panel {
      position: static;
    }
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
