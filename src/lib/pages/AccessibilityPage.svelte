<!--
  The accessibility statement: the target (WCAG 2.2 AA), how the site is
  tested, what the panel in the corner does and does not do, and the known
  limits, with a way to report a problem.
-->
<script lang="ts">
  import { useI18n } from '$lib/context';
  import { REPO_URL } from '$lib/config';
  import Seo from '$lib/components/Seo.svelte';

  const i18n = $derived(useI18n());
  const t = $derived(i18n.t);
</script>

<Seo id="accessibility" title={t('a11y.title')} description={t('a11y.description')} />

<div class="wrap page">
  <h1>{t('a11y.h1')}</h1>
  <p class="lead">{t('a11y.lead')}</p>
  <h2>{t('a11y.doneTitle')}</h2>
  <ul>
    <li>{t('a11y.done1')}</li>
    <li>{t('a11y.done2')}</li>
    <li>{t('a11y.done3')}</li>
    <li>{t('a11y.done4')}</li>
    <li>{t('a11y.done5')}</li>
  </ul>
  <h2>{t('a11y.panelTitle')}</h2>
  <p>{t('a11y.panel')}</p>
  <h2>{t('a11y.limitsTitle')}</h2>
  <ul>
    <li>{t('a11y.limit1')}</li>
    <li>{t('a11y.limit2')}</li>
  </ul>
  <h2>{t('a11y.reportTitle')}</h2>
  <p>
    {t('a11y.report')} <a href={`${REPO_URL}/issues`}>{t('a11y.reportLink')}</a>.
  </p>
</div>

<style>
  .page {
    padding-top: 2.5rem;
  }

  ul {
    max-width: var(--measure);
    padding-left: 1.2rem;
  }

  li {
    margin-bottom: 0.4rem;
  }

  h2 {
    margin-top: 2rem;
  }
</style>
