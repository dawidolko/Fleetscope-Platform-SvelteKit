<!--
  The frame of every inner page: the section navigation beside (wide screens)
  or above (phones) the content, a line with the source and date of the data,
  the page content, and the strip of related pages before the footer. Sections
  fade in as they scroll into view.
-->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { PageId } from '$lib/routes';
  import { reveal } from '$lib/reveal';
  import PageNav from './PageNav.svelte';
  import NextSteps from './NextSteps.svelte';

  let {
    sections,
    current,
    stamp = '',
    children,
  }: {
    sections: { id: string; label: string }[];
    current: PageId;
    stamp?: string;
    children: Snippet;
  } = $props();

  function revealSections(node: HTMLElement) {
    const stops: (() => void)[] = [];
    for (const section of node.querySelectorAll<HTMLElement>(':scope > section, :scope > .bezel')) {
      const result = reveal(section);
      if (result) stops.push(result.destroy);
    }
    return { destroy: () => stops.forEach((stop) => stop()) };
  }
</script>

<div class="wrap layout">
  <PageNav {sections} />
  <div class="body" use:revealSections>
    {#if stamp}
      <p class="stamp">{stamp}</p>
    {/if}
    {@render children()}
    <NextSteps {current} />
  </div>
</div>

<style>
  .layout {
    display: grid;
    grid-template-columns: 13rem minmax(0, 1fr);
    gap: 2rem;
    padding-top: 2.5rem;
    align-items: start;
  }

  .body {
    min-width: 0;
  }

  .stamp {
    display: inline-block;
    margin: 0 0 1rem;
    padding: 0.25rem 0.75rem;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: var(--surface);
    color: var(--ink-muted);
    font-size: var(--step--1);
  }

  @media (max-width: 1000px) {
    .layout {
      grid-template-columns: minmax(0, 1fr);
      gap: 0;
      padding-top: 0;
    }

    .body {
      padding-top: 1.5rem;
    }
  }
</style>
