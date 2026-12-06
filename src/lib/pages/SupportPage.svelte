<!--
  Support: how to help keep Fleetscope free, without ads and without
  tracking. A photo header with the plain facts (no ads, no trackers, free,
  open code), what support pays for, then the ways to give: GitHub Sponsors
  and Buy Coffee always, Patronite only once PATRONITE_URL is set, and reporting a problem.
-->
<script lang="ts">
  import { useI18n } from '$lib/context';
  import { COFFEE_URL, PATRONITE_URL, REPO_URL, SPONSORS_URL } from '$lib/config';
  import Seo from '$lib/components/Seo.svelte';
  import PageHero from '$lib/components/PageHero.svelte';
  import NextSteps from '$lib/components/NextSteps.svelte';

  const i18n = $derived(useI18n());
  const t = $derived(i18n.t);
  const figures = $derived([
    { label: t('sup.figAds'), value: '0' },
    { label: t('sup.figTrackers'), value: '0' },
    { label: t('sup.figPrice'), value: t('sup.figPriceValue') },
    { label: t('sup.figCode'), value: 'MIT' },
  ]);
</script>

<Seo id="support" title={t('sup.title')} description={t('sup.description')} />

<PageHero
  photo="page-support"
  position="50% 55%"
  title={t('sup.h1')}
  lead={t('sup.lead')}
  {figures}
>
  {#snippet actions()}
    <a class="button" href={SPONSORS_URL} rel="noopener noreferrer">{t('sup.sponsorsCta')}</a>
    <a class="button" href={COFFEE_URL} rel="noopener noreferrer">{t('sup.coffeeCta')}</a>
  {/snippet}
</PageHero>

<div class="wrap page">
  <section aria-labelledby="sup-what">
    <h2 id="sup-what">{t('sup.whatTitle')}</h2>
    <ul class="uses">
      {#each [1, 2, 3] as n (n)}
        <li>
          <span class="no num" aria-hidden="true">{n}</span>
          <h3>{t(`sup.use${n}Title`)}</h3>
          <p>{t(`sup.use${n}`)}</p>
        </li>
      {/each}
    </ul>
  </section>

  <section aria-labelledby="sup-ways">
    <h2 id="sup-ways">{t('sup.waysTitle')}</h2>
    <ul class="ways">
      <li class="way primary">
        <h3>GitHub Sponsors</h3>
        <p>{t('sup.sponsors')}</p>
        <a class="button" href={SPONSORS_URL} rel="noopener noreferrer">{t('sup.sponsorsCta')}</a>
      </li>
      <li class="way primary">
        <h3>Buy Coffee</h3>
        <p>{t('sup.coffee')}</p>
        <a class="button" href={COFFEE_URL} rel="noopener noreferrer">{t('sup.coffeeCta')}</a>
      </li>
      {#if PATRONITE_URL}
        <li class="way">
          <h3>Patronite</h3>
          <p>{t('sup.patronite')}</p>
          <a class="button" href={PATRONITE_URL} rel="noopener noreferrer">
            {t('sup.patroniteCta')}
          </a>
        </li>
      {/if}
      <li class="way">
        <h3>{t('sup.codeTitle')}</h3>
        <p>{t('sup.code')}</p>
        <a class="button" href={REPO_URL} rel="noopener noreferrer">{t('sup.codeCta')}</a>
      </li>
    </ul>
  </section>

  <NextSteps current="support" />
</div>

<style>
  .page {
    padding-top: 2.5rem;
    padding-bottom: 1rem;
  }

  section + section {
    margin-top: 3rem;
  }

  .uses,
  .ways {
    list-style: none;
    margin: 1.25rem 0 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr));
    gap: 1rem;
  }

  .uses li {
    padding: 1.25rem;
    border: 1px solid var(--line);
    border-radius: var(--radius-bezel);
    background: var(--surface);
  }

  .no {
    display: inline-grid;
    place-items: center;
    width: 2rem;
    height: 2rem;
    border: 2px solid var(--accent);
    border-radius: 2px;
    color: var(--accent-ink);
    font-weight: 700;
  }

  h3 {
    margin: 0.6rem 0 0.4rem;
  }

  .uses p,
  .way p {
    margin: 0;
    color: var(--ink-muted);
  }

  .way {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    padding: 1.5rem;
    border: 1px solid var(--line);
    border-top: 3px solid var(--line);
    border-radius: var(--radius-bezel);
    background: var(--surface);
    box-shadow: var(--shadow);
  }

  .way h3 {
    margin: 0;
  }

  .way .button {
    margin-top: auto;
    align-self: flex-start;
  }

  .way.primary {
    border-top-color: var(--accent);
  }

  .way.primary .button {
    background: var(--accent);
    border-color: var(--accent);
    color: var(--on-accent);
  }
</style>
