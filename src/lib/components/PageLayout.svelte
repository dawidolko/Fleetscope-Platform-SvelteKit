<!--
  The frame of every inner page: the photographic header with the title, the
  source and date of the data and the page's live figures, then the section
  navigation as a row of register tabs above the content, the page content
  at full width, and the slider of related pages before the footer. Sections fade
  in as they scroll into view.
-->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { PageId } from '$lib/routes';
  import { reveal } from '$lib/reveal';
  import PageNav from './PageNav.svelte';
  import NextSteps from './NextSteps.svelte';
  import PageHero from './PageHero.svelte';

  let {
    sections,
    current,
    stamp = '',
    photo,
    title,
    lead,
    figures = [],
    position,
    actions,
    children,
  }: {
    sections: { id: string; label: string }[];
    current: PageId;
    stamp?: string;
    photo: string;
    title: string;
    lead: string;
    figures?: { label: string; value: string; detail?: string }[];
    position?: string;
    actions?: Snippet;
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

<PageHero {photo} {title} {lead} kicker={stamp} {figures} {position} {actions} />

<div class="wrap layout">
  <PageNav {sections} />
  <div class="body" use:revealSections>
    {@render children()}
    <NextSteps {current} />
  </div>
</div>

<style>
  .layout {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 1.5rem;
    padding-top: 1.5rem;
    align-items: start;
  }

  .body {
    min-width: 0;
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
