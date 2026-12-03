<!--
  A horizontal slider of cards: a scroll-snap track that works with touch,
  trackpad and the keyboard (the track is focusable and the arrow keys move
  one card), previous and next buttons in the slider's own header so they
  never sit outside the viewport, and an optional slow auto-advance that stops
  on hover, on keyboard focus and with the pause button (WCAG 2.2.2), and
  never starts when the reader prefers reduced motion. Items are <li>
  elements passed as children.
-->
<script lang="ts">
  import { onMount, type Snippet } from 'svelte';
  import { useI18n } from '$lib/context';

  let {
    label,
    autoplay = 0,
    width = 'min(82%, 18rem)',
    head,
    children,
  }: {
    label: string;
    autoplay?: number;
    width?: string;
    head?: Snippet;
    children: Snippet;
  } = $props();

  const i18n = $derived(useI18n());
  let track: HTMLUListElement | undefined = $state();
  let atStart = $state(true);
  let atEnd = $state(false);
  let paused = $state(false);
  let hovering = $state(false);
  let reduced = $state(true);

  function step(): number {
    const first = track?.querySelector('li');
    if (!first || !track) return 300;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    return first.getBoundingClientRect().width + gap;
  }

  function update() {
    if (!track) return;
    atStart = track.scrollLeft <= 4;
    atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
  }

  function move(direction: 1 | -1) {
    track?.scrollBy({ left: direction * step(), behavior: reduced ? 'auto' : 'smooth' });
  }

  function advance() {
    if (paused || hovering || !track) return;
    if (track.contains(document.activeElement)) return;
    if (atEnd) track.scrollTo({ left: 0, behavior: 'smooth' });
    else move(1);
  }

  function keys(event: KeyboardEvent) {
    if (event.target !== track) return;
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      move(1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      move(-1);
    }
  }

  onMount(() => {
    reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    update();
    const observer = new ResizeObserver(update);
    if (track) observer.observe(track);
    const timer = autoplay && !reduced ? setInterval(advance, autoplay) : null;
    return () => {
      observer.disconnect();
      if (timer) clearInterval(timer);
    };
  });
</script>

<div
  class="carousel"
  role="group"
  aria-roledescription={i18n.t('carousel.role')}
  aria-label={label}
  style={`--card-width: ${width}`}
  onmouseenter={() => (hovering = true)}
  onmouseleave={() => (hovering = false)}
>
  <div class="bar">
    <div class="head">{@render head?.()}</div>
    <div class="controls">
      {#if autoplay && !reduced}
        <button
          type="button"
          class="ctl"
          aria-pressed={paused}
          aria-label={i18n.t('carousel.pause')}
          onclick={() => (paused = !paused)}
        >
          <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
            {#if paused}
              <path d="M4 2.5v11l9-5.5z" fill="currentColor" />
            {:else}
              <path d="M4 2.5h3v11H4zM9 2.5h3v11H9z" fill="currentColor" />
            {/if}
          </svg>
        </button>
      {/if}
      <button
        type="button"
        class="ctl"
        disabled={atStart}
        aria-label={i18n.t('carousel.previous')}
        onclick={() => move(-1)}
      >
        <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
          <path
            d="M12.5 4.5 7 10l5.5 5.5"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </button>
      <button
        type="button"
        class="ctl"
        disabled={atEnd}
        aria-label={i18n.t('carousel.next')}
        onclick={() => move(1)}
      >
        <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
          <path
            d="M7.5 4.5 13 10l-5.5 5.5"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </button>
    </div>
  </div>
  <!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
  <ul
    bind:this={track}
    class="track"
    tabindex="0"
    aria-label={i18n.t('carousel.hint', { label })}
    onscroll={update}
    onkeydown={keys}
  >
    {@render children()}
  </ul>
</div>

<style>
  .carousel {
    display: grid;
    gap: 1rem;
    min-width: 0;
  }

  .bar {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: space-between;
    gap: 0.75rem 1.5rem;
  }

  .head {
    min-width: 0;
    flex: 1 1 18rem;
  }

  .head :global(h2),
  .head :global(p) {
    margin-bottom: 0.25rem;
  }

  .controls {
    display: flex;
    gap: 0.4rem;
  }

  .ctl {
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    padding: 0;
    border: 1px solid var(--line-strong);
    border-radius: var(--radius-small);
    background: var(--surface);
    color: var(--ink);
    cursor: pointer;
    transition:
      background-color 0.15s,
      color 0.15s,
      border-color 0.15s;
  }

  .ctl:hover:not(:disabled) {
    background: var(--accent);
    border-color: var(--accent);
    color: var(--on-accent);
  }

  .ctl:disabled {
    opacity: 0.4;
    cursor: default;
  }

  .track {
    position: relative;
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: var(--card-width);
    gap: 1rem;
    margin: 0;
    padding: 0.25rem 0.1rem 1rem;
    list-style: none;
    overflow-x: auto;
    overscroll-behavior-x: contain;
    scroll-snap-type: x mandatory;
    scroll-padding-inline: 0.1rem;
    scrollbar-width: thin;
    scrollbar-color: var(--line) transparent;
  }

  .track:focus-visible {
    outline-offset: 4px;
  }

  .track > :global(li) {
    scroll-snap-align: start;
    min-width: 0;
  }
</style>
