<!--
  Site footer: the data sources with their attribution, the secondary pages,
  the support links and the author. The Patronite link appears only once
  PATRONITE_URL is set in $lib/config.
-->
<script lang="ts">
  import { useI18n } from '$lib/context';
  import { pathFor } from '$lib/routes';
  import { AUTHOR_NAME, AUTHOR_URL, PATRONITE_URL, REPO_URL, SPONSORS_URL } from '$lib/config';

  const i18n = $derived(useI18n());
</script>

<footer class="site-footer">
  <div class="wrap grid">
    <section aria-labelledby="footer-data">
      <h2 id="footer-data">{i18n.t('footer.data')}</h2>
      <p>{i18n.t('footer.dataText')}</p>
      <p><a href={pathFor('sources', i18n.locale)}>{i18n.t('footer.sourcesLink')}</a></p>
    </section>
    <section aria-labelledby="footer-site">
      <h2 id="footer-site">{i18n.t('footer.site')}</h2>
      <ul>
        <li><a href={pathFor('sources', i18n.locale)}>{i18n.t('nav.sources')}</a></li>
        <li><a href={pathFor('accessibility', i18n.locale)}>{i18n.t('nav.accessibility')}</a></li>
        <li><a href={pathFor('support', i18n.locale)}>{i18n.t('nav.support')}</a></li>
        <li><a href={REPO_URL} rel="noopener">{i18n.t('footer.code')}</a></li>
      </ul>
    </section>
    <section aria-labelledby="footer-support">
      <h2 id="footer-support">{i18n.t('footer.support')}</h2>
      <p>{i18n.t('footer.supportText')}</p>
      <ul>
        <li><a href={SPONSORS_URL} rel="noopener">GitHub Sponsors</a></li>
        {#if PATRONITE_URL}
          <li><a href={PATRONITE_URL} rel="noopener">Patronite</a></li>
        {/if}
      </ul>
    </section>
  </div>
  <div class="wrap base">
    <p>
      {i18n.t('footer.author')} <a href={AUTHOR_URL}>{AUTHOR_NAME}</a>. {i18n.t('footer.license')}
    </p>
  </div>
</footer>

<style>
  .site-footer {
    margin-top: 4rem;
    border-top: 1px solid var(--line);
    background: var(--surface);
    font-size: var(--step--1);
    color: var(--ink-muted);
  }

  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 2rem;
    padding-block: 2.5rem 1.5rem;
  }

  h2 {
    font-size: var(--step-1);
    color: var(--ink);
  }

  ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 0.1rem;
  }

  li a {
    display: inline-flex;
    align-items: center;
    min-height: 32px;
  }

  .base {
    padding-block: 1rem 2rem;
    border-top: 1px solid var(--line);
  }

  .base p {
    margin: 0;
  }
</style>
