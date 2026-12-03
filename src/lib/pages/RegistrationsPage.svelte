<!--
  First registrations month by month from the CEPiK statistics: by vehicle
  type for the whole of Poland, and all vehicles by voivodeship, each with the
  last four years side by side. The type and the voivodeship live in the
  address.
-->
<script lang="ts">
  import { onMount } from 'svelte';
  import type { registrationsData } from '$lib/server/data';
  import { useI18n } from '$lib/context';
  import { formatChange, formatDate, formatMonth, formatNumber } from '$lib/format';
  import { readParams, writeParams } from '$lib/url-state';
  import Seo from '$lib/components/Seo.svelte';
  import YearCompare from '$lib/components/YearCompare.svelte';
  import ShareLink from '$lib/components/ShareLink.svelte';
  import SourceNote from '$lib/components/SourceNote.svelte';
  import PageLayout from '$lib/components/PageLayout.svelte';
  import Carousel from '$lib/components/Carousel.svelte';
  import Change from '$lib/components/Change.svelte';

  let { data }: { data: ReturnType<typeof registrationsData> } = $props();
  const i18n = $derived(useI18n());
  const t = $derived(i18n.t);

  let type = $state('passenger-car');
  let region = $state('14');
  let ready = false;

  onMount(() => {
    const params = readParams();
    const p = params.get('type');
    if (p && data.types.some((x) => x.id === p)) type = p;
    const r = params.get('region');
    if (r && data.voivodeships.some((v) => v.code === r)) region = r;
    ready = true;
  });

  $effect(() => {
    const values = { type, region };
    if (ready) writeParams(values, { type: 'passenger-car', region: '14' });
  });

  const typeSeries = $derived(data.types.find((x) => x.id === type) ?? data.types[0]);
  const regionSeries = $derived(
    data.voivodeships.find((v) => v.code === region) ?? data.voivodeships[0],
  );
  type Years = Record<string, (number | null)[]>;
  const at = (years: Years, key: string) => {
    const [y, m] = key.split('-');
    return years[y]?.[Number(m) - 1] ?? null;
  };
  const yearBefore = $derived(
    `${Number(data.latestMonth.slice(0, 4)) - 1}${data.latestMonth.slice(4)}`,
  );
  const last12 = (years: Years) => {
    let sum = 0;
    const [y, m] = data.latestMonth.split('-').map(Number);
    for (let i = 0; i < 12; i += 1) {
      const date = new Date(Date.UTC(y, m - 1 - i, 1));
      const key = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
      sum += at(years, key) ?? 0;
    }
    return sum;
  };
  const cars = $derived(data.types.find((x) => x.id === 'passenger-car') ?? data.types[0]);
  const carsLatest = $derived(at(cars.years, data.latestMonth));
  const carsYearAgo = $derived(at(cars.years, yearBefore));
  const allLatest = $derived(
    data.types.reduce((sum, x) => sum + (at(x.years, data.latestMonth) ?? 0), 0),
  );
  const cards = $derived(
    data.types
      .map((x) => {
        const latest = at(x.years, data.latestMonth);
        const before = at(x.years, yearBefore);
        return {
          id: x.id,
          latest,
          total: last12(x.years),
          change: latest !== null && before ? latest / before - 1 : null,
        };
      })
      .filter((x) => x.total > 0),
  );
  const figures = $derived([
    {
      label: t('reg.figCars', { month: formatMonth(i18n.locale, data.latestMonth) }),
      value: formatNumber(i18n.locale, carsLatest),
      detail:
        carsLatest !== null && carsYearAgo
          ? t('reg.figVsYear', {
              change: formatChange(i18n.locale, carsLatest / carsYearAgo - 1),
            })
          : undefined,
    },
    { label: t('reg.figAll'), value: formatNumber(i18n.locale, allLatest) },
    { label: t('reg.figCars12'), value: formatNumber(i18n.locale, last12(cars.years)) },
    { label: t('reg.figTypes'), value: formatNumber(i18n.locale, data.types.length) },
  ]);

  function pickType(id: string) {
    type = id;
    document.getElementById('type-title')?.scrollIntoView({
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
  }

  const sections = $derived([
    { id: 'types-title', label: t('reg.typesTitle') },
    { id: 'type-title', label: t('reg.typeTitle') },
    { id: 'region-title', label: t('reg.regionTitle') },
    { id: 'next-steps', label: t('home.nextTitle') },
  ]);
</script>

<Seo
  id="registrations"
  title={t('reg.title')}
  description={t('reg.description')}
  jsonLd={[
    {
      '@context': 'https://schema.org',
      '@type': 'Dataset',
      name: t('reg.datasetName'),
      description: t('reg.description'),
      creator: { '@type': 'Organization', name: 'Ministerstwo Cyfryzacji (CEPiK)' },
      license: 'https://creativecommons.org/licenses/by/4.0/',
      spatialCoverage: 'Poland',
      temporalCoverage: `2014-01/${data.latestMonth}`,
      isBasedOn: ['https://dane.gov.pl/pl/dataset/440', 'https://dane.gov.pl/pl/dataset/487'],
    },
  ]}
/>

<PageLayout
  {sections}
  current="registrations"
  stamp={t('common.stampCepik', {
    month: formatMonth(i18n.locale, data.stamps.cepik.period),
    date: formatDate(i18n.locale, data.stamps.cepik.fetchedAt),
  })}
  photo="page-registrations"
  title={t('reg.h1')}
  lead={t('reg.lead', { month: formatMonth(i18n.locale, data.latestMonth) })}
  {figures}
>
  <ShareLink />

  <section aria-labelledby="types-title">
    <Carousel label={t('reg.typesTitle')} width="min(78%, 15rem)">
      {#snippet head()}
        <h2 id="types-title">{t('reg.typesTitle')}</h2>
        <p class="muted">
          {t('reg.typesIntro', { month: formatMonth(i18n.locale, data.latestMonth) })}
        </p>
      {/snippet}
      {#each cards as card (card.id)}
        <li class="type-card" class:active={card.id === type}>
          <span class="type-name">{t(`type.${card.id}`)}</span>
          <span class="type-value num">{formatNumber(i18n.locale, card.latest)}</span>
          <span class="type-meta">
            <Change value={card.change} />
            {t('reg.vsYearShort')}
          </span>
          <span class="type-meta">
            {t('reg.types12', { total: formatNumber(i18n.locale, card.total) })}
          </span>
          <button
            type="button"
            class="button"
            aria-pressed={card.id === type}
            onclick={() => pickType(card.id)}
          >
            {t('reg.typeShow')}<span class="visually-hidden">: {t(`type.${card.id}`)}</span>
          </button>
        </li>
      {/each}
    </Carousel>
  </section>

  <section aria-labelledby="type-title">
    <h2 id="type-title">{t('reg.typeTitle')}</h2>
    <label class="control">
      {t('reg.typeLabel')}
      <select bind:value={type}>
        {#each data.types as option (option.id)}
          <option value={option.id}>{t(`type.${option.id}`)}</option>
        {/each}
      </select>
    </label>
    <YearCompare
      series={typeSeries.years}
      label={t('reg.typeChart', { type: t(`type.${typeSeries.id}`) })}
    />
  </section>

  <section aria-labelledby="region-title">
    <h2 id="region-title">{t('reg.regionTitle')}</h2>
    <p>{t('reg.regionText')}</p>
    <label class="control">
      {t('map.regionLabel')}
      <select bind:value={region}>
        {#each data.voivodeships as v (v.code)}
          <option value={v.code}>{v.name}</option>
        {/each}
      </select>
    </label>
    <YearCompare
      series={regionSeries.years}
      label={t('reg.regionChart', { name: regionSeries.name })}
    />
  </section>

  <SourceNote
    sources={[
      {
        name: 'CEPiK (dane.gov.pl)',
        period: formatMonth(i18n.locale, data.stamps.cepik.period),
        fetchedAt: data.stamps.cepik.fetchedAt,
      },
    ]}
  />
</PageLayout>

<style>
  section {
    margin-top: 2.5rem;
    display: grid;
    gap: 1rem;
  }

  section h2 {
    margin: 0;
  }

  .muted {
    color: var(--ink-muted);
  }

  .type-card {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
    height: 100%;
    padding: 1rem 1.1rem 1.1rem;
    border: 1px solid var(--line);
    border-top: 3px solid var(--line);
    border-radius: var(--radius-bezel);
    background: var(--surface);
    box-shadow: var(--shadow);
  }

  .type-card.active {
    border-top-color: var(--accent);
  }

  .type-name {
    font-family: var(--font-display);
    font-weight: 600;
    font-size: var(--step-1);
    line-height: 1.2;
  }

  .type-value {
    font-size: var(--step-3);
    font-weight: 700;
    color: var(--accent-ink);
    line-height: 1.1;
  }

  .type-meta {
    color: var(--ink-muted);
    font-size: var(--step--1);
  }

  .type-card .button {
    margin-top: auto;
    align-self: flex-start;
  }
</style>
