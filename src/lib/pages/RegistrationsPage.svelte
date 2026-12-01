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
  import { formatDate, formatMonth } from '$lib/format';
  import { readParams, writeParams } from '$lib/url-state';
  import Seo from '$lib/components/Seo.svelte';
  import YearCompare from '$lib/components/YearCompare.svelte';
  import ShareLink from '$lib/components/ShareLink.svelte';
  import SourceNote from '$lib/components/SourceNote.svelte';
  import PageLayout from '$lib/components/PageLayout.svelte';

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
  const sections = $derived([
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
>
  <h1>{t('reg.h1')}</h1>
  <p class="lead">{t('reg.lead', { month: formatMonth(i18n.locale, data.latestMonth) })}</p>
  <ShareLink />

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
</style>
