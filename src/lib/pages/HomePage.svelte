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
  import { AUTHOR_NAME, AUTHOR_URL, REPO_URL } from '$lib/config';
  import Dial from '$lib/components/Dial.svelte';
  import Odometer from '$lib/components/Odometer.svelte';
  import Readout from '$lib/components/Readout.svelte';
  import Change from '$lib/components/Change.svelte';
  import Chart from '$lib/components/Chart.svelte';
  import Photo from '$lib/components/Photo.svelte';
  import Sparkline from '$lib/components/Sparkline.svelte';
  import SourceNote from '$lib/components/SourceNote.svelte';
  import NextSteps from '$lib/components/NextSteps.svelte';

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
        itemStyle: { color: c.accent, borderRadius: [2, 2, 0, 0] },
        barWidth: '62%',
      },
    ],
  });
</script>

<Seo
  id="home"
  title={t('home.title')}
  description={t('home.description')}
  jsonLd={[
    {
      '@context': 'https://schema.org',
      '@type': 'Person',
      '@id': `${AUTHOR_URL}/#person`,
      name: AUTHOR_NAME,
      url: AUTHOR_URL,
      jobTitle: 'Fullstack / AI Developer',
      sameAs: ['https://github.com/dawidolko', REPO_URL],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [1, 2, 3, 4].map((n) => ({
        '@type': 'Question',
        name: t(`home.faq${n}q`),
        acceptedAnswer: { '@type': 'Answer', text: t(`home.faq${n}a`) },
      })),
    },
  ]}
/>

<svelte:head>
  <link
    rel="preload"
    as="image"
    type="image/avif"
    imagesrcset="/img/hero-traffic-640.avif 640w, /img/hero-traffic-1024.avif 1024w, /img/hero-traffic-1600.avif 1600w"
    imagesizes="100vw"
    fetchpriority="high"
  />
</svelte:head>

<div class="hero-band">
  <div class="photo">
    <Photo name="hero-traffic" alt="" priority />
  </div>
  <section class="hero wrap" aria-labelledby="hero-title">
    <div class="intro">
      <p class="kicker stamp-mark">
        {t('home.kicker', {
          month: formatMonth(i18n.locale, data.latestMonth),
        })}
      </p>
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
      <p class="dial-note stamp stamp-mark">
        {t('home.stamp', {
          month: formatMonth(i18n.locale, data.latestMonth),
          date: formatDate(i18n.locale, data.stamps.cepik.fetchedAt),
        })}
      </p>
    </div>
  </section>
</div>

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
      <div class="spark">
        <span class="cell-detail">{t('home.trendSpark')}</span>
        <Sparkline values={data.trend.slice(-12).map((point) => point.value)} />
      </div>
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

<div class="wrap">
  <NextSteps current="home" headingId="next-title" />
</div>

<section class="band how" aria-labelledby="how-title">
  <div class="wrap">
    <h2 id="how-title">{t('home.howTitle')}</h2>
    <ol class="steps">
      {#each [1, 2, 3] as n (n)}
        <li class="card">
          <span class="step-no" aria-hidden="true">{n}</span>
          <h3>{t(`home.how${n}Title`)}</h3>
          <p>{t(`home.how${n}Text`)}</p>
        </li>
      {/each}
    </ol>
  </div>
</section>

<section class="wrap status" aria-labelledby="status-title">
  <h2 id="status-title">{t('home.statusTitle')}</h2>
  <p>{t('home.statusText')}</p>
  <ul class="cards">
    <li class="card">
      <h3>{t('home.statusCepik')}</h3>
      <p>
        {t('home.statusUpTo', {
          period: formatMonth(i18n.locale, data.stamps.cepik.period),
          date: formatDate(i18n.locale, data.stamps.cepik.fetchedAt),
        })}
      </p>
    </li>
    <li class="card">
      <h3>{t('home.statusEurostat')}</h3>
      <p>
        {t('home.statusUpTo', {
          period: data.stamps.eurostat.period,
          date: formatDate(i18n.locale, data.stamps.eurostat.fetchedAt),
        })}
      </p>
    </li>
    <li class="card">
      <h3>{t('home.statusApi')}</h3>
      <p>{data.stamps.api.status === 'ok' ? t('home.statusOk') : t('home.statusWaiting')}</p>
    </li>
  </ul>
</section>

<section class="band faq" aria-labelledby="faq-title">
  <div class="wrap narrow">
    <h2 id="faq-title">{t('home.faqTitle')}</h2>
    {#each [1, 2, 3, 4] as n (n)}
      <details>
        <summary>{t(`home.faq${n}q`)}</summary>
        <p>{t(`home.faq${n}a`)}</p>
      </details>
    {/each}
  </div>
</section>

<section class="closing" aria-labelledby="close-title">
  <div class="photo">
    <Photo name="closing-interchange" alt="" sizes="100vw" />
  </div>
  <div class="wrap closing-inner">
    <h2 id="close-title">{t('home.closeTitle')}</h2>
    <p>{t('home.closeText')}</p>
    <a class="button primary" href={pathFor('map', i18n.locale)}>{t('home.closeCta')}</a>
  </div>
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
  .hero-band {
    position: relative;
    isolation: isolate;
    color: #f4f5f6;
  }

  .hero-band + section {
    margin-top: 2rem;
  }

  .photo {
    position: absolute;
    inset: 0;
    z-index: -2;
    overflow: hidden;
  }

  .hero-band::after,
  .closing::after {
    content: '';
    position: absolute;
    inset: 0;
    z-index: -1;
    background: linear-gradient(
      90deg,
      rgb(11 22 30 / 0.94) 0%,
      rgb(11 22 30 / 0.82) 55%,
      rgb(11 22 30 / 0.62) 100%
    );
  }

  .hero-band h1 {
    color: #fff;
  }

  .kicker {
    margin: 0 0 1.2rem;
    color: #ffb4a8;
    background: rgb(11 22 30 / 0.55);
  }

  .hero-band .lead {
    color: #e6e8ea;
  }

  .hero-band .button {
    background: rgb(11 22 30 / 0.75);
    color: #fff;
    border-color: rgb(255 255 255 / 0.6);
  }

  .hero-band .button:hover {
    color: #fff;
    border-color: #8fe0da;
  }

  .hero-band .button:first-child {
    background: #8fe0da;
    color: #06201f;
    border-color: #8fe0da;
  }

  .hero-band .gauge {
    background: var(--surface);
    border: 1px solid var(--line);
    border-top: 4px solid var(--accent);
    border-radius: 2px 2px var(--radius-bezel) var(--radius-bezel);
    padding: 1.25rem 1rem;
    color: var(--ink);
  }

  .spark {
    margin-top: 0.5rem;
    display: grid;
    gap: 0.25rem;
  }

  .band {
    background: var(--surface);
    border-block: 1px solid var(--line);
    padding-block: 3rem;
    margin-top: 3rem;
  }

  .steps,
  .cards {
    list-style: none;
    margin: 1.5rem 0 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
    gap: 1rem;
  }

  .card {
    padding: 1.25rem;
    border: 1px solid var(--line);
    border-radius: var(--radius-bezel);
    background: var(--bg);
  }

  .card h3 {
    margin: 0.5rem 0;
    font-size: var(--step-1);
  }

  .card p {
    margin: 0;
    color: var(--ink-muted);
  }

  .step-no {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 2rem;
    height: 2rem;
    border: 2px solid var(--accent);
    border-radius: 2px;
    color: var(--accent-ink);
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }

  .status {
    margin-top: 3rem;
  }

  .narrow {
    max-width: 52rem;
  }

  .faq details {
    border-bottom: 1px solid var(--line);
    padding: 0.25rem 0;
  }

  .faq summary {
    cursor: pointer;
    min-height: 44px;
    display: flex;
    align-items: center;
    font-weight: 600;
  }

  .faq details p {
    margin: 0 0 1rem;
    color: var(--ink-muted);
  }

  .closing {
    position: relative;
    isolation: isolate;
    margin-top: 3rem;
    color: #f4f5f6;
  }

  .closing-inner {
    padding-block: 4rem;
    display: grid;
    gap: 0.75rem;
    justify-items: start;
  }

  .closing h2 {
    color: #fff;
  }

  .closing p {
    margin: 0;
    color: #e6e8ea;
  }

  .primary {
    background: var(--accent);
    color: var(--on-accent);
    border-color: var(--accent);
  }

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
    background: var(--accent);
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
