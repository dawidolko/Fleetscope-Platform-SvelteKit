<!--
  The breadcrumb trail above an inner page: a link back to the home page and
  the current page as plain text. The same trail is written as BreadcrumbList
  data by Seo.svelte.
-->
<script lang="ts">
  import type { Crumb } from '$lib/crumbs';

  let { crumbs, label }: { crumbs: Crumb[]; label: string } = $props();
</script>

<nav class="crumbs wrap" aria-label={label}>
  <ol>
    {#each crumbs as crumb, index (crumb.path)}
      <li>
        {#if index < crumbs.length - 1}
          <a href={crumb.path}>{crumb.name}</a>
        {:else}
          <span aria-current="page">{crumb.name}</span>
        {/if}
      </li>
    {/each}
  </ol>
</nav>

<style>
  .crumbs {
    padding-top: 1rem;
    padding-bottom: 0.75rem;
    font-size: 0.875rem;
    color: var(--ink-muted);
  }

  ol {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem 0;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  li:not(:last-child)::after {
    content: '/';
    margin: 0 0.5rem;
  }

  a {
    display: inline-flex;
    align-items: center;
    min-height: 24px;
    color: inherit;
  }

  [aria-current] {
    color: var(--ink);
  }
</style>
