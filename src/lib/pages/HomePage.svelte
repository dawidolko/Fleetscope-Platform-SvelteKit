<!--
  Home: the instrument cluster. The dial reads the share of plug-in cars
  (battery electric and plug-in hybrid) among new cars in Poland against the
  EU average; the strip below gives the size of the car fleet, the latest
  month of first registrations and car density, then the last two years of
  registrations month by month.
-->
<script lang="ts">
  import { scrollRegion } from '$lib/scroll-region';
  import type { homeData } from '$lib/server/data';
  import { useI18n } from '$lib/context';
  import { formatNumber, formatPercent, formatMonth, formatDate, monthName } from '$lib/format';
  import { pathFor } from '$lib/routes';
  import { axisStyle, tooltipStyle, GRID, type ChartColors } from '$lib/chart';
  import Seo from '$lib/components/Seo.svelte';
  import Dial from '$lib/components/Dial.svelte';
  import Odometer from '$lib/components/Odometer.svelte';
  import Readout from '$lib/components/Readout.svelte';
  import Change from '$lib/components/Change.svelte';
  import Chart from '$lib/components/Chart.svelte';
  import SourceNote from '$lib/components/SourceNote.svelte';

  let { data }: { data: ReturnType<typeof homeData> } = $props();
  const i18n = $derived(useI18n());
  const t = $derived(i18n.t);

  const pluginShare = $derived(((data.ev.bev ?? 0) + data.ev.phev) / data.ev.total);
  const bevShare = $derived((data.ev.bev ?? 0) / data.ev.total);
  const dialMax = $derived(
    Math.max(0.2, Math.ceil(Math.max(pluginShare, data.ev.euPluginShare ?? 0) * 1.3 * 10) / 10),
  );
  const change = $derived(
    data.cars.latest !== null && data.cars.yearAgo
      ? data.cars.latest / data.cars.yearAgo - 1
      : null,
  );
  const ytdChange = $derived(
    data.cars.ytd !== null && data.cars.ytdPrevious
      ? data.cars.ytd / data.cars.ytdPrevious - 1
      : null,
  );
  const monthLabel = (key: string) => {
    const [year, month] = key.split('-').map(Number);
    return `${monthName(i18n.locale, month, 'short')} ${String(year).slice(2)}`;
  };

  const buildTrend = (c: ChartColors) => ({
    grid: GRID,
    tooltip: tooltipStyle(c),
    xAxis: {
      type: 'category',
      data: data.trend.map((point) => monthLabel(point.month)),
      ...axisStyle(c),
      splitLine: { show: false },
    },
    yAxis: { type: 'value', ...axisStyle(c) },
    series: [
      {
        type: 'bar',
        name: t('home.trendSeries'),
        data: data.trend.map((point) => point.value),
        itemStyle: { color: c.amber, borderRadius: [2, 2, 0, 0] },
        barWidth: '62%',
      },
    ],
  });
</script>

<Seo id="home" title={t('home.title')} description={t('home.description')} />

<section class="hero wrap" aria-labelledby="hero-title">
  <div class="intro">
    <h1 id="hero-title">{t('home.h1')}</h1>
    <p class="lead">{t('home.lead')}</p>
    <p class="links">
      <a class="button" href={pathFor('map', i18n.locale)}>{t('home.ctaMap')}</a>
      <a class="button" href={pathFor('electric', i18n.locale)}>{t('home.ctaElectric')}</a>
    </p>
  </div>
  <div class="gauge">
    <Dial
      value={pluginShare}
      max={dialMax}
      reference={data.ev.euPluginShare}
      readout={formatPercent(i18n.locale, pluginShare)}
      caption={t('home.dialCaption', { year: data.ev.year })}
      referenceLabel={t('home.dialReference', {
        value: formatPercent(i18n.locale, data.ev.euPluginShare),
      })}
      ticks={Math.round(dialMax * 10)}
      tickFormat={(v) => formatPercent(i18n.locale, v, 0)}
    />
    <p class="dial-note">
      {t('home.dialNote', {
        bev: formatPercent(i18n.locale, bevShare),
        phev: formatPercent(i18n.locale, data.ev.phev / data.ev.total),
        total: formatNumber(i18n.locale, data.ev.total),
      })}
    </p>
    <p class="dial-note stamp">
      {t('home.stamp', {
        month: formatMonth(i18n.locale, data.latestMonth),
        date: formatDate(i18n.locale, data.stamps.cepik.fetchedAt),
      })}
    </p>
  </div>
</section>

<section class="wrap" aria-labelledby="cluster-title">
  <h2 id="cluster-title" class="visually-hidden">{t('home.clusterTitle')}</h2>
  <div class="cluster bezel">
    <div class="cell fleet">
      <span class="cell-label">{t('home.fleetLabel', { year: data.fleet.year })}</span>
      {#if data.fleet.total !== null}
        <Odometer value={data.fleet.total} label={formatNumber(i18n.locale, data.fleet.total)} />
      {/if}
      <span class="cell-detail">{t('home.fleetDetail')}</span>
    </div>
    <div class="cell">
      <Readout
        label={t('home.registrationsLabel', { month: formatMonth(i18n.locale, data.latestMonth) })}
        value={formatNumber(i18n.locale, data.cars.latest)}
      >
        {#snippet detail()}
          <Change value={change} />
          {t('home.vsYearAgo')}
          <br />
          {t('home.ytd')}
          <span class="num">{formatNumber(i18n.locale, data.cars.ytd)}</span>
          (<Change value={ytdChange} />)
        {/snippet}
      </Readout>
    </div>
    <div class="cell">
      <Readout
        label={t('home.densityLabel', { year: data.density.year })}
        value={formatNumber(i18n.locale, data.density.pl)}
      >
        {#snippet detail()}
          {t('home.densityEu', { value: formatNumber(i18n.locale, data.density.eu) })}
        {/snippet}
      </Readout>
      {#if data.density.eu}
        <div class="bars" aria-hidden="true">
          <span class="bar pl" style={`width: ${(data.density.pl / 1000) * 100}%`}></span>
          <span class="bar eu" style={`width: ${(data.density.eu / 1000) * 100}%`}></span>
        </div>
      {/if}
    </div>
  </div>
</section>

<section class="wrap trend" aria-labelledby="trend-title">
  <h2 id="trend-title">{t('home.trendTitle')}</h2>
  <p>{t('home.trendText')}</p>
  <div class="bezel chart-panel">
    <Chart build={buildTrend} label={t('home.trendChart')} height={280} />
  </div>
  <details class="data-table">
    <summary>{t('common.showTable')}</summary>
    <div class="table-scroll" use:scrollRegion={t('common.tableRegion')}>
      <table class="data">
        <caption>{t('home.trendTitle')}</caption>
        <thead>
          <tr>
            <th scope="col">{t('common.month')}</th><th scope="col" class="n">
              {t('home.trendSeries')}
            </th>
          </tr>
        </thead>
        <tbody>
          {#each data.trend as point (point.month)}
            <tr>
              <th scope="row">{formatMonth(i18n.locale, point.month)}</th>
              <td class="n">{formatNumber(i18n.locale, point.value)}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  </details>
</section>

<section class="wrap next" aria-labelledby="next-title">
  <h2 id="next-title">{t('home.nextTitle')}</h2>
  <ul>
    {#each ['map', 'registrations', 'electric', 'europe', 'mycar'] as const as id (id)}
      <li>
        <a href={pathFor(id, i18n.locale)}>{t(`nav.${id}`)}</a>
        <span>{t(`home.next.${id}`)}</span>
      </li>
    {/each}
  </ul>
</section>

<div class="wrap">
  <SourceNote
    sources={[
      {
        name: 'CEPiK (dane.gov.pl)',
        period: formatMonth(i18n.locale, data.stamps.cepik.period),
        fetchedAt: data.stamps.cepik.fetchedAt,
      },
      {
        name: 'Eurostat',
        period: data.stamps.eurostat.period,
        fetchedAt: data.stamps.eurostat.fetchedAt,
      },
    ]}
  />
</div>

<style>
  .hero {
    display: grid;
    grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr);
    gap: 2rem;
    align-items: center;
    padding-block: clamp(2rem, 6vw, 4.5rem) 2rem;
  }

  .links {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
  }

  .gauge {
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  .dial-note {
    font-size: var(--step--1);
    color: var(--ink-muted);
    text-align: center;
    max-width: 36ch;
  }

  .cluster {
    display: grid;
    grid-template-columns: 1.3fr 1fr 1fr;
  }

  .cell {
    padding: 1.4rem 1.5rem;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    min-width: 0;
  }

  .cell + .cell {
    border-left: 1px solid var(--line);
  }

  .cell-label,
  .cell-detail {
    font-size: var(--step--1);
    color: var(--ink-muted);
  }

  .bars {
    display: grid;
    gap: 4px;
    margin-top: 0.25rem;
  }

  .bar {
    display: block;
    height: 6px;
    border-radius: 3px;
  }

  .bar.pl {
    background: var(--amber);
  }

  .bar.eu {
    background: var(--ink-muted);
  }

  .trend {
    margin-top: 3rem;
  }

  .chart-panel {
    padding: 1rem;
  }

  .next {
    margin-top: 3rem;
  }

  .next ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
    gap: 0.5rem 2rem;
  }

  .next li {
    display: flex;
    flex-direction: column;
    padding: 0.75rem 0 0.75rem 1rem;
    border-left: 3px solid var(--amber);
  }

  .next a {
    font-family: var(--font-display);
    font-size: var(--step-1);
    font-weight: 600;
  }

  .next span {
    color: var(--ink-muted);
    font-size: var(--step--1);
  }

  @media (max-width: 860px) {
    .hero {
      grid-template-columns: 1fr;
    }

    .cluster {
      grid-template-columns: 1fr;
    }

    .cell + .cell {
      border-left: 0;
      border-top: 1px solid var(--line);
    }
  }
</style>
