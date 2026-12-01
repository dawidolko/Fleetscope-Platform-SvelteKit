<!--
  The source line every screen carries: which source the figures come from,
  the period they cover and when the snapshot was last fetched.
-->
<script lang="ts">
  import { onMount } from 'svelte';
  import { useI18n } from '$lib/context';
  import { formatDate } from '$lib/format';
  import { pathFor } from '$lib/routes';

  let {
    sources,
  }: { sources: { name: string; period: string; fetchedAt: string; href?: string }[] } = $props();
  const i18n = $derived(useI18n());
  const REFRESH_DAYS = 30;
  let now = $state(0);
  onMount(() => {
    now = Date.now();
  });
  const stale = (fetchedAt: string) =>
    now > 0 && now - Date.parse(fetchedAt) > REFRESH_DAYS * 3 * 86_400_000;
</script>

<aside class="source-note" aria-label={i18n.t('source.label')}>
  <ul>
    {#each sources as source (source.name)}
      <li>
        <span class="name">{i18n.t('source.from')} {source.name}</span>
        <span>{i18n.t('source.period')} {source.period}</span>
        <span>{i18n.t('source.fetched')} {formatDate(i18n.locale, source.fetchedAt)}</span>
        {#if stale(source.fetchedAt)}
          <strong class="stale">{i18n.t('source.stale')}</strong>
        {/if}
      </li>
    {/each}
  </ul>
  <a href={pathFor('sources', i18n.locale)}>{i18n.t('source.more')}</a>
</aside>

<style>
  .source-note {
    margin-top: 1.5rem;
    padding: 0.85rem 1rem;
    border-left: 3px solid var(--amber);
    background: var(--surface);
    font-size: var(--step--1);
    color: var(--ink-muted);
  }

  ul {
    list-style: none;
    margin: 0 0 0.4rem;
    padding: 0;
  }

  li {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem 1rem;
  }

  a {
    display: inline-flex;
    align-items: center;
    min-height: 28px;
  }

  .name {
    color: var(--ink);
    font-weight: 500;
  }

  .stale {
    color: var(--ink);
    border: 1px solid var(--amber);
    border-radius: 999px;
    padding: 0 0.5rem;
  }
</style>
