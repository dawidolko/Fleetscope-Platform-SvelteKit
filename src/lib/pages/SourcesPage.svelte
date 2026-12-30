<!--
  The data sources: what each one gives, its licence and attribution, the
  datasets read, the period the snapshot covers, when it was fetched and, for
  the CEPiK API, whether the last attempt got an answer.
-->
<script lang="ts">
  import type { sourcesData } from '$lib/server/data';
  import { useI18n } from '$lib/context';
  import { formatDate, formatMonth, formatNumber } from '$lib/format';
  import Seo from '$lib/components/Seo.svelte';
  import credits from '../../../static/credits.json';
  import PageLayout from '$lib/components/PageLayout.svelte';
  import StatusLamp from '$lib/components/StatusLamp.svelte';

  let { data }: { data: ReturnType<typeof sourcesData> } = $props();
  const i18n = $derived(useI18n());
  const t = $derived(i18n.t);
  const eurostatLink = (code: string) =>
    `https://ec.europa.eu/eurostat/databrowser/view/${code}/default/table`;
  const figures = $derived([
    { label: t('src.figSources'), value: formatNumber(i18n.locale, 3) },
    {
      label: t('src.figCepik'),
      value: formatMonth(i18n.locale, data.cepik.latestMonth),
    },
    {
      label: t('src.figEurostat'),
      value: data.stamps.eurostat.period,
    },
    { label: t('src.figPhotos'), value: formatNumber(i18n.locale, credits.length) },
  ]);
  const sections = $derived([
    { id: 'src-cepik', label: t('src.cepikTitle') },
    { id: 'src-api', label: t('src.apiTitle') },
    { id: 'src-eurostat', label: t('src.eurostatTitle') },
    { id: 'src-geo', label: t('src.geoTitle') },
    { id: 'src-credits', label: t('src.creditsTitle') },
    { id: 'src-method', label: t('src.methodTitle') },
  ]);
</script>

<Seo id="sources" title={t('src.title')} description={t('src.description')} />

<PageLayout
  {sections}
  current="sources"
  stamp={t('common.stampCepik', {
    month: formatMonth(i18n.locale, data.stamps.cepik.period),
    date: formatDate(i18n.locale, data.stamps.cepik.fetchedAt),
  })}
  photo="page-sources"
  title={t('src.h1')}
  lead={t('src.lead')}
  {figures}
>
  <section class="source bezel" aria-labelledby="src-cepik">
    <h2 id="src-cepik">{t('src.cepikTitle')}</h2>
    <p>{t('src.cepikText')}</p>
    <dl>
      <dt>{t('src.licence')}</dt>
      <dd><a href="https://creativecommons.org/licenses/by/4.0/deed.pl">CC BY 4.0</a></dd>
      <dt>{t('src.attribution')}</dt>
      <dd>{t('src.cepikAttribution')}</dd>
      <dt>{t('src.datasets')}</dt>
      <dd>
        <ul>
          {#each data.cepik.datasets as url (url)}
            <li><a href={url}>{url.replace('https://', '')}</a></li>
          {/each}
        </ul>
      </dd>
      <dt>{t('src.period')}</dt>
      <dd>{t('src.cepikPeriod', { to: formatMonth(i18n.locale, data.cepik.latestMonth) })}</dd>
      <dt>{t('src.fetched')}</dt>
      <dd>{formatDate(i18n.locale, data.cepik.fetchedAt)}</dd>
    </dl>
  </section>

  <section class="source bezel" aria-labelledby="src-api">
    <h2 id="src-api">{t('src.apiTitle')}</h2>
    <p>{t('src.apiText')}</p>
    {#if data.api.status === 'ok'}
      <StatusLamp tone="ok">
        <p>{t('src.apiOk', { month: formatMonth(i18n.locale, data.api.lastSuccess) })}</p>
      </StatusLamp>
    {:else}
      <StatusLamp>
        <p>
          {t('src.apiDown', {
            date: data.api.lastAttempt ? formatDate(i18n.locale, data.api.lastAttempt.at) : '–',
          })}
        </p>
      </StatusLamp>
    {/if}
    <dl>
      <dt>{t('src.licence')}</dt>
      <dd>{t('src.apiLicence')}</dd>
      <dt>{t('src.attribution')}</dt>
      <dd>{t('src.cepikAttribution')}</dd>
      <dt>{t('src.endpoint')}</dt>
      <dd><a href="https://api.cepik.gov.pl/doc">api.cepik.gov.pl</a></dd>
      <dt>{t('src.limits')}</dt>
      <dd>{t('src.apiLimits')}</dd>
      <dt>{t('src.period')}</dt>
      <dd>
        {data.api.months.length
          ? data.api.months.map((m) => formatMonth(i18n.locale, m)).join(', ')
          : t('api.none')}
      </dd>
    </dl>
  </section>

  <section class="source bezel" aria-labelledby="src-eurostat">
    <h2 id="src-eurostat">{t('src.eurostatTitle')}</h2>
    <p>{t('src.eurostatText')}</p>
    <dl>
      <dt>{t('src.licence')}</dt>
      <dd>
        <a href="https://ec.europa.eu/eurostat/about-us/policies/copyright">
          {t('src.eurostatLicence')}
        </a>
      </dd>
      <dt>{t('src.attribution')}</dt>
      <dd>{t('src.eurostatAttribution')}</dd>
      <dt>{t('src.datasets')}</dt>
      <dd>
        <ul>
          {#each data.eurostat.datasets as code (code)}
            <li>
              <a href={eurostatLink(code)}>{code}</a>: {t(`src.dataset.${code}`)}
            </li>
          {/each}
        </ul>
      </dd>
      <dt>{t('src.fetched')}</dt>
      <dd>{formatDate(i18n.locale, data.eurostat.fetchedAt)}</dd>
    </dl>
  </section>

  <section class="source bezel" aria-labelledby="src-geo">
    <h2 id="src-geo">{t('src.geoTitle')}</h2>
    <p>{t('src.geoText')}</p>
    <p>
      {t('src.geoNotice')}
      <span lang="en">© EuroGeographics for the administrative boundaries.</span>
    </p>
    <p>
      {t('src.geoCounties')}
      <a href="https://www.geoportal.gov.pl/pl/dane/panstwowy-rejestr-granic-prg/">
        geoportal.gov.pl
      </a>
    </p>
  </section>

  <section class="source bezel" aria-labelledby="src-credits">
    <h2 id="src-credits">{t('src.creditsTitle')}</h2>
    <p>{t('src.creditsText')}</p>
    <ul>
      {#each credits as credit (credit.file)}
        <li>
          <a href={credit.source} rel="noopener noreferrer">
            {i18n.locale === 'pl' ? credit.titlePl : credit.title}
          </a>
          {t('src.creditsBy')}
          {credit.author},
          <a href={credit.licenseUrl} rel="noopener noreferrer">
            {i18n.locale === 'pl' ? credit.licensePl : credit.license}
          </a>
        </li>
      {/each}
    </ul>
  </section>

  <section aria-labelledby="src-method">
    <h2 id="src-method">{t('src.methodTitle')}</h2>
    <p>{t('src.method1')}</p>
    <p>{t('src.method2')}</p>
    <p>{t('src.method3')}</p>
  </section>
</PageLayout>

<style>
  .source {
    margin-top: 1.5rem;
    padding: 1.5rem;
  }

  section {
    margin-top: 2rem;
  }

  dl {
    display: grid;
    grid-template-columns: minmax(8rem, 12rem) 1fr;
    gap: 0.5rem 1rem;
    margin: 1rem 0 0;
  }

  dt {
    color: var(--ink-muted);
  }

  dd {
    margin: 0;
    min-width: 0;
    overflow-wrap: anywhere;
  }

  dd ul {
    margin: 0;
    padding-left: 1.1rem;
  }

  @media (max-width: 600px) {
    dl {
      grid-template-columns: 1fr;
    }

    dd {
      margin-bottom: 0.5rem;
    }
  }
</style>
