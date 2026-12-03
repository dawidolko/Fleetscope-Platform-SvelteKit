<!--
  The error page, also served by GitHub Pages as 404.html for any address
  that does not exist. It speaks the language of the address it was asked for.
-->
<script lang="ts">
  import { page } from '$app/state';
  import { useI18n } from '$lib/context';
  import { pathFor } from '$lib/routes';

  const i18n = $derived(useI18n());
</script>

<svelte:head>
  <title>{i18n.t('error.title')} | Fleetscope</title>
  <meta name="robots" content="noindex" />
</svelte:head>

<div class="wrap page">
  <p class="code num" aria-hidden="true">{page.status}</p>
  <h1>{i18n.t('error.title')}</h1>
  <p class="lead">{i18n.t('error.text')}</p>
  <p><a class="button" href={pathFor('home', i18n.locale)}>{i18n.t('error.home')}</a></p>
</div>

<style>
  .page {
    padding-block: 4rem;
  }

  .code {
    font-size: 5rem;
    font-weight: 700;
    color: var(--accent-ink);
    margin: 0;
    line-height: 1;
  }
</style>
