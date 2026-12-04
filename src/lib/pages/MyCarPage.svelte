<!--
  "Cars like mine": pick a make, a model and a production year and see how
  many such cars were registered in Poland for the first time, voivodeship by
  voivodeship, in the months the CEPiK API snapshot covers. Until the API job
  has collected a month, the page explains what it will show and why it is
  empty. The choice lives in the address.
-->
<script lang="ts">
  import { scrollRegion } from '$lib/scroll-region';
  import { onMount } from 'svelte';
  import type { myCarData } from '$lib/server/data';
  import { useI18n } from '$lib/context';
  import { formatDate, formatMonth, formatNumber } from '$lib/format';
  import { readInt, readParams, writeParams } from '$lib/url-state';
  import Seo from '$lib/components/Seo.svelte';
  import ShareLink from '$lib/components/ShareLink.svelte';
  import SourceNote from '$lib/components/SourceNote.svelte';
  import PageLayout from '$lib/components/PageLayout.svelte';
  import Pagination from '$lib/components/Pagination.svelte';

  import ApiNotice from '$lib/components/ApiNotice.svelte';
  import Carousel from '$lib/components/Carousel.svelte';

  let { data }: { data: ReturnType<typeof myCarData> } = $props();
  const i18n = $derived(useI18n());
  const t = $derived(i18n.t);

  const makes = $derived([...new Set(data.models.map((m) => m.make))].sort());
  let make = $state('');
  let model = $state('');
  let year = $state('');
  let page = $state(1);
  let size = $state(10);
  let ready = false;

  const models = $derived(
    [...new Set(data.models.filter((m) => m.make === make).map((m) => m.model))].sort(),
  );
  const years = $derived(
    [
      ...new Set(
        data.models
          .filter((m) => m.make === make && m.model === model)
          .map((m) => String(m.year ?? '')),
      ),
    ]
      .filter(Boolean)
      .sort()
      .reverse(),
  );
  const matches = $derived(
    data.models.filter(
      (m) => m.make === make && m.model === model && (!year || String(m.year) === year),
    ),
  );
  const total = $derived(matches.reduce((sum, m) => sum + m.total, 0));
  const byVoivodeship = $derived(
    data.voivodeships
      .map((v) => ({
        ...v,
        count: matches.reduce((sum, m) => sum + (m.byVoivodeship[v.code] ?? 0), 0),
      }))
      .sort((a, b) => b.count - a.count),
  );

  const makeTotals = $derived(
    makes
      .map((m) => ({
        make: m,
        total: data.models.filter((x) => x.make === m).reduce((sum, x) => sum + x.total, 0),
        models: new Set(data.models.filter((x) => x.make === m).map((x) => x.model)).size,
      }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 12),
  );
  const figures = $derived(
    data.models.length
      ? [
          { label: t('car.figMakes'), value: formatNumber(i18n.locale, makes.length) },
          {
            label: t('car.figModels'),
            value: formatNumber(
              i18n.locale,
              new Set(data.models.map((m) => `${m.make}|${m.model}`)).size,
            ),
          },
          {
            label: t('car.figCars'),
            value: formatNumber(
              i18n.locale,
              data.models.reduce((sum, m) => sum + m.total, 0),
            ),
          },
          { label: t('car.figMonths'), value: formatNumber(i18n.locale, data.months.length) },
        ]
      : [
          { label: t('car.figApi'), value: t('car.figWaiting') },
          {
            label: t('car.figLastTry'),
            value: data.stamps.api.lastAttempt
              ? formatDate(i18n.locale, data.stamps.api.lastAttempt)
              : '–',
          },
        ],
  );

  function pickMake(value: string) {
    make = value;
    model = '';
    year = '';
    document.getElementById('car-pickers')?.scrollIntoView({
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
  }

  onMount(() => {
    const p = readParams();
    const mk = p.get('make');
    if (mk && makes.includes(mk)) {
      make = mk;
      const md = p.get('model');
      if (md && models.includes(md)) {
        model = md;
        const y = p.get('year');
        if (y && years.includes(y)) year = y;
      }
    }
    page = readInt(p, 'page', 1);
    size = readInt(p, 'size', 10, [10, 25, 50]);
    ready = true;
  });

  $effect(() => {
    const values = { make, model, year, page: String(page), size: String(size) };
    if (ready) writeParams(values, { page: '1', size: '10' });
  });
  const sections = $derived([
    { id: 'car-how', label: t('car.howTitle') },
    ...(make && model ? [{ id: 'car-result', label: t('car.resultNav') }] : []),
    { id: 'next-steps', label: t('home.nextTitle') },
  ]);
</script>

<Seo id="mycar" title={t('car.title')} description={t('car.description')} />

<PageLayout
  {sections}
  current="mycar"
  stamp={data.months.length
    ? t('common.stampCepik', {
        month: formatMonth(i18n.locale, data.months.at(-1)),
        date: formatDate(i18n.locale, data.stamps.cepik.fetchedAt),
      })
    : t('common.stampCepikPending', {
        date: formatDate(i18n.locale, data.stamps.api.lastAttempt ?? data.stamps.cepik.fetchedAt),
      })}
  photo="page-my-car"
  position="50% 60%"
  title={t('car.h1')}
  lead={t('car.lead')}
  {figures}
>
  {#if data.models.length === 0}
    <ApiNotice status={data.stamps.api} what={t('car.pending')} />
    <section aria-labelledby="car-how">
      <h2 id="car-how">{t('car.howTitle')}</h2>
      <p>{t('car.how1')}</p>
      <p>{t('car.how2')}</p>
    </section>
  {:else}
    <p>
      {t('car.coverage', {
        from: formatMonth(i18n.locale, data.months[0]),
        to: formatMonth(i18n.locale, data.months.at(-1)),
      })}
    </p>
    <section class="makes" aria-labelledby="car-makes">
      <Carousel label={t('car.makesTitle')} width="min(70%, 12.5rem)">
        {#snippet head()}
          <h2 id="car-makes">{t('car.makesTitle')}</h2>
        {/snippet}
        {#each makeTotals as row (row.make)}
          <li class="make-card">
            <span class="make-name">{row.make}</span>
            <span class="make-value num">{formatNumber(i18n.locale, row.total)}</span>
            <span class="make-meta">
              {t('car.makesModels', { count: formatNumber(i18n.locale, row.models) })}
            </span>
            <button type="button" class="button" onclick={() => pickMake(row.make)}>
              {t('car.makesPick')}<span class="visually-hidden">: {row.make}</span>
            </button>
          </li>
        {/each}
      </Carousel>
    </section>
    <form id="car-pickers" class="pickers" onsubmit={(event) => event.preventDefault()}>
      <label class="control">
        <span><span class="code" aria-hidden="true">D.1</span> {t('car.make')}</span>
        <select bind:value={make} onchange={() => ((model = ''), (year = ''))}>
          <option value="">{t('car.choose')}</option>
          {#each makes as option (option)}
            <option value={option}>{option}</option>
          {/each}
        </select>
      </label>
      <label class="control">
        <span><span class="code" aria-hidden="true">D.3</span> {t('car.model')}</span>
        <select bind:value={model} disabled={!make} onchange={() => (year = '')}>
          <option value="">{t('car.choose')}</option>
          {#each models as option (option)}
            <option value={option}>{option}</option>
          {/each}
        </select>
      </label>
      <label class="control">
        {t('car.year')}
        <select bind:value={year} disabled={!model}>
          <option value="">{t('car.anyYear')}</option>
          {#each years as option (option)}
            <option value={option}>{option}</option>
          {/each}
        </select>
      </label>
    </form>
    <ShareLink />

    {#if make && model}
      <section aria-labelledby="car-result" aria-live="polite">
        <h2 id="car-result">
          {t('car.result', {
            count: formatNumber(i18n.locale, total),
            car: `${make} ${model}${year ? ` (${year})` : ''}`,
          })}
        </h2>
        <div class="table-scroll" use:scrollRegion={t('common.tableRegion')}>
          <table class="data">
            <thead>
              <tr>
                <th scope="col">{t('map.voivodeship')}</th>
                <th scope="col" class="n">{t('car.count')}</th>
              </tr>
            </thead>
            <tbody>
              {#each byVoivodeship.slice((page - 1) * size, page * size) as v (v.code)}
                <tr>
                  <th scope="row">{v.name}</th>
                  <td class="n">{formatNumber(i18n.locale, v.count)}</td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
        <Pagination total={byVoivodeship.length} bind:page bind:size label={t('pager.label')} />
      </section>
    {/if}
  {/if}

  <SourceNote
    sources={[
      {
        name: 'CEPiK API',
        period: data.months.length ? formatMonth(i18n.locale, data.months.at(-1)) : t('api.none'),
        fetchedAt: data.stamps.api.lastAttempt ?? data.stamps.cepik.fetchedAt,
      },
    ]}
  />
</PageLayout>

<style>
  .makes {
    margin-bottom: 1.5rem;
  }

  .make-card {
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
    height: 100%;
    padding: 1rem 1.1rem 1.1rem;
    border: 1px solid var(--line);
    border-top: 3px solid var(--accent);
    border-radius: var(--radius-bezel);
    background: var(--surface);
    box-shadow: var(--shadow);
  }

  .make-name {
    font-family: var(--font-display);
    font-size: var(--step-1);
    font-weight: 600;
  }

  .make-value {
    font-size: var(--step-2);
    font-weight: 700;
    color: var(--accent-ink);
  }

  .make-meta {
    color: var(--ink-muted);
    font-size: var(--step--1);
  }

  .make-card .button {
    margin-top: auto;
    align-self: flex-start;
  }

  .pickers {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
    gap: 1rem 1.5rem;
    margin: 1.5rem 0 1rem;
  }

  .pickers :global(.control select) {
    width: 100%;
    min-width: 0;
  }

  section {
    margin-top: 2rem;
  }
</style>
