<!--
  The counties of Poland on one map, from the CEPiK API records of one month:
  coloured by cars, by the electric or the imported share or by the average
  production year, with a panel for the chosen county and a table of the
  counties of the chosen voivodeship, highest first. A county can be chosen on
  the map, in the list or in the table; the measure and the county live in the
  address. A county from another voivodeship moves the page to that one.
-->
<script lang="ts">
  import { onMount } from 'svelte';
  import { scrollRegion } from '$lib/scroll-region';
  import type { ApiStatus, County } from '$lib/types';
  import { useI18n } from '$lib/context';
  import { formatMonth, formatNumber, formatPercent } from '$lib/format';
  import { classify } from '$lib/classify';
  import { readInt, readParams, writeParams } from '$lib/url-state';
  import ApiNotice from './ApiNotice.svelte';
  import Legend from './Legend.svelte';
  import MapView from './MapView.svelte';
  import Pagination from './Pagination.svelte';

  let {
    counties,
    month,
    region = $bindable(),
    regions,
    status,
  }: {
    counties: County[];
    month: string | null;
    region: string;
    regions: { code: string; name: string }[];
    status: ApiStatus;
  } = $props();

  const i18n = $derived(useI18n());
  const t = $derived(i18n.t);

  const METRICS = ['cars', 'electric', 'imported', 'year'] as const;
  type Metric = (typeof METRICS)[number];
  const FUELS = ['petrol', 'hybrid', 'diesel', 'electric', 'gas'] as const;

  let metric = $state<Metric>('cars');
  let picked = $state('');
  let page = $state(1);
  let size = $state(10);
  let ready = false;

  onMount(() => {
    const params = readParams();
    const wanted = params.get('cmetric');
    if (wanted && (METRICS as readonly string[]).includes(wanted)) metric = wanted as Metric;
    const county = counties.find((c) => c.code === params.get('county'));
    if (county) {
      picked = county.code;
      region = county.voivodeship;
    }
    page = readInt(params, 'cpage', 1);
    size = readInt(params, 'csize', 10, [10, 25, 50]);
    ready = true;
  });

  const valueOf = (c: County, m: Metric): number | null =>
    m === 'cars'
      ? c.total
      : m === 'electric'
        ? (c.fuel.electric ?? 0) / c.total
        : m === 'imported'
          ? (c.origin.imported ?? 0) / c.total
          : c.meanYear;
  const format = (m: Metric, value: number | null) =>
    m === 'cars'
      ? formatNumber(i18n.locale, value)
      : m === 'year'
        ? value === null
          ? '–'
          : value.toLocaleString(i18n.locale, { useGrouping: false, minimumFractionDigits: 1 })
        : formatPercent(i18n.locale, value);

  const ranked = $derived(
    [...counties].sort(
      (a, b) =>
        (valueOf(b, metric) ?? -Infinity) - (valueOf(a, metric) ?? -Infinity) ||
        a.name.localeCompare(b.name, 'pl'),
    ),
  );
  const listed = $derived(ranked.filter((c) => c.voivodeship === region));
  const current = $derived(
    listed.find((c) => c.code === picked) ??
      [...listed].sort((a, b) => b.total - a.total)[0] ??
      ranked[0],
  );
  const values = $derived(Object.fromEntries(counties.map((c) => [c.code, valueOf(c, metric)])));
  const names = $derived(Object.fromEntries(counties.map((c) => [c.code, c.name])));
  const classes = $derived(classify(Object.values(values)));
  const regionName = $derived(regions.find((r) => r.code === region)?.name ?? '');

  $effect(() => {
    const address = {
      cmetric: metric,
      county: picked && current?.code === picked ? picked : '',
      cpage: String(page),
      csize: String(size),
    };
    if (ready) writeParams(address, { cmetric: 'cars', cpage: '1', csize: '10' });
  });

  function pick(code: string) {
    const county = counties.find((c) => c.code === code);
    if (!county) return;
    if (county.voivodeship !== region) page = 1;
    picked = code;
    region = county.voivodeship;
  }
</script>

<section class="counties" aria-labelledby="counties-title">
  <h2 id="counties-title">{t('map.countiesTitle')}</h2>
  {#if counties.length && current}
    <p>{t('map.countiesText', { month: formatMonth(i18n.locale, month) })}</p>
    <div class="tools">
      <div class="segmented" role="group" aria-label={t('map.countyMetricLabel')}>
        {#each METRICS as m (m)}
          <button
            type="button"
            class="button"
            aria-pressed={metric === m}
            onclick={() => (metric = m)}
          >
            {t(`map.countyMetric.${m}`)}
          </button>
        {/each}
      </div>
      <label class="control">
        {t('map.countyPick')}
        <select value={current.code} onchange={(event) => pick(event.currentTarget.value)}>
          {#each regions as r (r.code)}
            <optgroup label={r.name}>
              {#each counties.filter((c) => c.voivodeship === r.code) as c (c.code)}
                <option value={c.code}>{c.name}</option>
              {/each}
            </optgroup>
          {/each}
        </select>
      </label>
    </div>

    <div class="layout" id="county-view">
      <div class="map-col">
        <MapView
          outline="/geo/poland-counties.json"
          attribution={t('map.countyBorders')}
          lazy
          {values}
          {names}
          {classes}
          selected={current.code}
          onselect={pick}
          format={(v) => format(metric, v)}
          label={t('map.countyMapLabel')}
          height={500}
        />
        <Legend {classes} format={(v) => format(metric, v)} />
      </div>

      <div class="panel bezel" role="group" aria-labelledby="county-title" aria-live="polite">
        <h3 id="county-title">{current.name}</h3>
        <p class="where">
          {regionName}. {t('map.countyRank', {
            rank: ranked.indexOf(current) + 1,
            total: ranked.length,
            metric: t(`map.countyMetric.${metric}`),
          })}
        </p>
        {#if current.joined}
          <p class="where">{t('map.countyJoined')}</p>
        {/if}
        <dl class="figures">
          {#each METRICS as m (m)}
            <div class:active={metric === m}>
              <dt>{t(`map.countyMetric.${m}`)}</dt>
              <dd class="num">{format(m, valueOf(current, m))}</dd>
            </div>
          {/each}
        </dl>
        <h4>{t('map.countyFuel')}</h4>
        <ul class="fuels">
          {#each FUELS as fuel (fuel)}
            <li>
              <span>{t(`fuel.${fuel}`)}</span>
              <span class="bar" aria-hidden="true">
                <span style={`width: ${((current.fuel[fuel] ?? 0) / current.total) * 100}%`}></span>
              </span>
              <span class="num">
                {formatPercent(i18n.locale, (current.fuel[fuel] ?? 0) / current.total)}
              </span>
            </li>
          {/each}
        </ul>
        <h4>{t('map.countyMakes')}</h4>
        <p class="makes">
          {current.makes
            .map(([make, count]) => `${make} ${formatNumber(i18n.locale, count)}`)
            .join(', ')}
        </p>
      </div>
    </div>

    <h3 class="list-title">{t('map.countiesList', { name: regionName })}</h3>
    <div class="table-scroll" use:scrollRegion={t('common.tableRegion')}>
      <table class="data">
        <thead>
          <tr>
            <th scope="col">{t('map.county')}</th>
            {#each METRICS as m (m)}
              <th scope="col" class="n">{t(`map.countyMetric.${m}`)}</th>
            {/each}
            <th scope="col">{t('map.countyMakes')}</th>
          </tr>
        </thead>
        <tbody>
          {#each listed.slice((page - 1) * size, page * size) as c (c.code)}
            <tr aria-current={c === current ? 'true' : undefined}>
              <th scope="row">
                <button
                  type="button"
                  class="row-select"
                  aria-pressed={c === current}
                  onclick={() => pick(c.code)}
                >
                  {c.name}
                </button>
              </th>
              {#each METRICS as m (m)}
                <td class="n">{format(m, valueOf(c, m))}</td>
              {/each}
              <td>
                {c.makes
                  .slice(0, 3)
                  .map(([make]) => make)
                  .join(', ')}
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
    <Pagination total={listed.length} bind:page bind:size label={t('pager.label')} />
    <p class="where">{t('map.countiesJoinedNote')}</p>
  {:else}
    <ApiNotice {status} what={t('map.countiesPending')} />
  {/if}
</section>

<style>
  .counties {
    margin-top: 3rem;
  }

  .tools {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    gap: 1rem 1.5rem;
    margin: 1rem 0;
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

  .panel h3 {
    margin: 0;
  }

  .panel h4 {
    margin: 1rem 0 0.4rem;
    font-size: var(--step-0);
  }

  .where {
    margin: 0.35rem 0 0;
    font-size: var(--step--1);
    color: var(--ink-muted);
  }

  .figures {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.75rem 1rem;
    margin: 1rem 0 0;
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

  .fuels {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 0.35rem;
    font-size: var(--step--1);
  }

  .fuels li {
    display: grid;
    grid-template-columns: 6.5rem minmax(0, 1fr) 3.75rem;
    align-items: center;
    gap: 0.6rem;
  }

  .fuels .num {
    text-align: right;
  }

  .bar {
    height: 0.55rem;
    background: var(--surface-2);
    border: 1px solid var(--line);
  }

  .bar span {
    display: block;
    height: 100%;
    background: var(--accent);
  }

  .makes {
    margin: 0;
    font-size: var(--step--1);
  }

  .list-title {
    margin: 2rem 0 0.75rem;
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
