<!--
  The accessibility statement: the target (WCAG 2.2 AA), how the site is
  tested, what the panel in the corner does and does not do, and the known
  limits, with a way to report a problem. A photo header carries the plain
  facts; the statement itself stays a readable column.
-->
<script lang="ts">
  import { useI18n } from '$lib/context';
  import { REPO_URL } from '$lib/config';
  import Seo from '$lib/components/Seo.svelte';
  import PageHero from '$lib/components/PageHero.svelte';
  import NextSteps from '$lib/components/NextSteps.svelte';

  const i18n = $derived(useI18n());
  const t = $derived(i18n.t);
  const figures = $derived([
    { label: t('a11y.figTarget'), value: 'WCAG 2.2 AA' },
    { label: t('a11y.figThemes'), value: '2' },
    { label: t('a11y.figTables'), value: t('a11y.figTablesValue') },
    { label: t('a11y.figKeyboard'), value: t('a11y.figKeyboardValue') },
  ]);
</script>

<Seo id="accessibility" title={t('a11y.title')} description={t('a11y.description')} />

<PageHero
  photo="page-accessibility"
  position="50% 60%"
  title={t('a11y.h1')}
  lead={t('a11y.lead')}
  {figures}
/>

<div class="wrap page">
  <div class="statement">
    <section aria-labelledby="a11y-done" class="card">
      <h2 id="a11y-done">{t('a11y.doneTitle')}</h2>
      <ul>
        <li>{t('a11y.done1')}</li>
        <li>{t('a11y.done2')}</li>
        <li>{t('a11y.done3')}</li>
        <li>{t('a11y.done4')}</li>
        <li>{t('a11y.done5')}</li>
      </ul>
    </section>
    <section aria-labelledby="a11y-panel" class="card">
      <h2 id="a11y-panel">{t('a11y.panelTitle')}</h2>
      <p>{t('a11y.panel')}</p>
    </section>
    <section aria-labelledby="a11y-limits" class="card">
      <h2 id="a11y-limits">{t('a11y.limitsTitle')}</h2>
      <ul>
        <li>{t('a11y.limit1')}</li>
        <li>{t('a11y.limit2')}</li>
      </ul>
    </section>
    <section aria-labelledby="a11y-report" class="card report">
      <h2 id="a11y-report">{t('a11y.reportTitle')}</h2>
      <p>
        {t('a11y.report')} <a href={`${REPO_URL}/issues`}>{t('a11y.reportLink')}</a>.
      </p>
    </section>
  </div>

  <NextSteps current="accessibility" />
</div>

<style>
  .page {
    padding-top: 2.5rem;
    padding-bottom: 1rem;
  }

  .statement {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 420px), 1fr));
    gap: 1rem;
  }

  .card {
    padding: 1.5rem;
    border: 1px solid var(--line);
    border-top: 3px solid var(--accent);
    border-radius: var(--radius-bezel);
    background: var(--surface);
  }

  .card h2 {
    font-size: var(--step-2);
  }

  .card p {
    margin: 0;
  }

  ul {
    margin: 0;
    padding-left: 1.2rem;
  }

  li + li {
    margin-top: 0.5rem;
  }
</style>
