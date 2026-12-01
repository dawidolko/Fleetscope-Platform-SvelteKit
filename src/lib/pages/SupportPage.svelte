<!--
  Support: how to help keep Fleetscope free, without ads and without
  tracking. GitHub Sponsors always; Patronite only once PATRONITE_URL is set.
-->
<script lang="ts">
  import { useI18n } from '$lib/context';
  import { PATRONITE_URL, REPO_URL, SPONSORS_URL } from '$lib/config';
  import Seo from '$lib/components/Seo.svelte';

  const i18n = $derived(useI18n());
  const t = $derived(i18n.t);
</script>

<Seo id="support" title={t('sup.title')} description={t('sup.description')} />

<div class="wrap page">
  <h1>{t('sup.h1')}</h1>
  <p class="lead">{t('sup.lead')}</p>
  <ul class="ways">
    <li class="bezel">
      <h2>GitHub Sponsors</h2>
      <p>{t('sup.sponsors')}</p>
      <a class="button" href={SPONSORS_URL} rel="noopener noreferrer">{t('sup.sponsorsCta')}</a>
    </li>
    {#if PATRONITE_URL}
      <li class="bezel">
        <h2>Patronite</h2>
        <p>{t('sup.patronite')}</p>
        <a class="button" href={PATRONITE_URL} rel="noopener noreferrer">{t('sup.patroniteCta')}</a>
      </li>
    {/if}
    <li class="bezel">
      <h2>{t('sup.codeTitle')}</h2>
      <p>{t('sup.code')}</p>
      <a class="button" href={REPO_URL} rel="noopener noreferrer">{t('sup.codeCta')}</a>
    </li>
  </ul>
</div>

<style>
  .page {
    padding-top: 2.5rem;
  }

  .ways {
    list-style: none;
    margin: 2rem 0 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
    gap: 1.25rem;
  }

  .ways li {
    padding: 1.5rem;
  }
</style>
