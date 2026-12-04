<!--
  The "On this page" navigation: a sticky row of register tabs on wide screens,
  the current one lifted like the tab of a filed card with its teal band, and
  a collapsible bar on phones. It links to section ids and follows the reader
  down the page (scroll-spy, aria-current="location"). Entries whose section is not on the page right now are hidden.
-->
<script lang="ts">
  import { onMount } from 'svelte';
  import { useI18n } from '$lib/context';

  let { sections }: { sections: { id: string; label: string }[] } = $props();
  const i18n = $derived(useI18n());

  let present = $state<string[]>([]);
  let active = $state('');
  let list: HTMLUListElement | undefined = $state();
  let mobile: HTMLDetailsElement | undefined = $state();
  let offset = $state(0);
  let height = $state(0);

  const items = $derived(sections.filter((section) => present.includes(section.id)));
  const activeLabel = $derived(items.find((item) => item.id === active)?.label ?? '');

  function measure() {
    present = sections.filter((s) => document.getElementById(s.id)).map((s) => s.id);
    let current = '';
    for (const id of present) {
      const element = document.getElementById(id);
      if (element && element.getBoundingClientRect().top <= 140) current = id;
    }
    active = current || present[0] || '';
  }

  $effect(() => {
    void active;
    void items;
    const link = list?.querySelector<HTMLElement>('a[aria-current="location"]');
    if (link) {
      offset = link.offsetTop;
      height = link.offsetHeight;
    }
  });

  onMount(() => {
    let frame = 0;
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    const observer = new MutationObserver(schedule);
    observer.observe(document.getElementById('main') ?? document.body, {
      childList: true,
      subtree: true,
    });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      observer.disconnect();
    };
  });

  function go() {
    if (mobile) mobile.open = false;
  }
</script>

{#snippet links()}
  <ul bind:this={list}>
    <span
      class="indicator"
      aria-hidden="true"
      style={`transform: translateY(${offset}px); height: ${height}px`}
    ></span>
    {#each items as item (item.id)}
      <li>
        <a
          href={`#${item.id}`}
          aria-current={item.id === active ? 'location' : undefined}
          onclick={go}
        >
          {item.label}
        </a>
      </li>
    {/each}
  </ul>
{/snippet}

<div class="page-nav" class:single={items.length < 2}>
  <nav class="desktop" aria-label={i18n.t('pagenav.label')}>
    <p class="title">{i18n.t('pagenav.title')}</p>
    {@render links()}
  </nav>
  <details class="mobile" bind:this={mobile}>
    <summary>
      <span>{i18n.t('pagenav.title')}</span>
      <span class="current">{activeLabel}</span>
    </summary>
    <nav aria-label={i18n.t('pagenav.label')}>
      {@render links()}
    </nav>
  </details>
</div>

<style>
  .page-nav {
    min-width: 0;
  }

  .page-nav.single {
    display: none;
  }

  .desktop {
    position: sticky;
    top: 0;
    z-index: 20;
    display: flex;
    align-items: flex-end;
    gap: 1.25rem;
    padding-top: 0.75rem;
    background: var(--bg);
    border-bottom: 1px solid var(--line-strong);
    box-shadow: 0 0 0 100vmax var(--bg);
    clip-path: inset(0 -100vmax);
  }

  .title {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  ul {
    position: relative;
    display: flex;
    gap: 0.25rem;
    overflow-x: auto;
    scrollbar-width: thin;
    list-style: none;
    margin: 0;
    padding: 0;
  }

  .indicator {
    display: none;
  }

  li a {
    display: flex;
    align-items: center;
    min-height: 44px;
    margin-bottom: -1px;
    padding: 0 1rem;
    border: 1px solid transparent;
    border-bottom: 0;
    border-radius: 6px 6px 0 0;
    white-space: nowrap;
    color: var(--ink-muted);
    font-weight: 600;
    font-size: var(--step--1);
    text-decoration: none;
    transition:
      color 0.15s,
      background-color 0.15s;
  }

  li a:hover {
    color: var(--ink);
    background: var(--surface-2);
  }

  li a[aria-current='location'] {
    color: var(--ink);
    background: var(--surface);
    border-color: var(--line-strong);
    box-shadow: inset 0 3px 0 var(--accent);
  }

  .mobile {
    display: none;
  }

  @media (max-width: 1000px) {
    .desktop {
      display: none;
    }

    .mobile {
      display: block;
      position: sticky;
      top: 0;
      z-index: 20;
      margin-inline: calc(var(--gutter) * -1);
      background: var(--surface);
      border-bottom: 1px solid var(--line);
    }

    summary {
      display: flex;
      justify-content: space-between;
      gap: 1rem;
      align-items: center;
      min-height: 48px;
      padding: 0 var(--gutter);
      cursor: pointer;
      font-weight: 600;
    }

    summary::before {
      order: 3;
    }

    .current {
      margin-left: auto;
      color: var(--accent-ink);
      font-weight: 500;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .mobile nav ul {
      flex-direction: column;
      overflow: visible;
      padding: 0 var(--gutter) 0.75rem;
    }

    .mobile li a {
      white-space: normal;
      border-radius: var(--radius-small);
      margin: 0;
    }

    .mobile li a[aria-current='location'] {
      box-shadow: inset 3px 0 0 var(--accent);
      border-color: transparent;
    }
  }
</style>
