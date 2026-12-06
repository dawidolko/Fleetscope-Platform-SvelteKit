<!--
  The support entry of the navigation: a heart pill that opens a small panel
  with GitHub Sponsors and Buy Coffee. A mouse opens it after a short hover,
  keyboard focus and a click or tap open it too; Escape, a click elsewhere or
  focus leaving it close it, and Escape returns focus to the pill. Between
  1001 and 1100 px the pill shows only the heart. In the folded mobile menu the
  pill gives way to a section with the two options as full-width buttons.
-->
<script lang="ts">
  import { useI18n } from '$lib/context';
  import { COFFEE_URL, SPONSORS_URL } from '$lib/config';

  const i18n = $derived(useI18n());
  let open = $state(false);
  let root: HTMLElement | undefined = $state();
  let button: HTMLButtonElement | undefined = $state();
  let timer: ReturnType<typeof setTimeout> | undefined;

  function later(next: boolean) {
    clearTimeout(timer);
    timer = setTimeout(() => (open = next), next ? 150 : 250);
  }

  function onPointerEnter(event: PointerEvent) {
    if (event.pointerType === 'mouse') later(true);
  }

  function onPointerLeave(event: PointerEvent) {
    if (event.pointerType === 'mouse') later(false);
  }

  function onFocusIn() {
    if (button?.matches(':focus-visible')) open = true;
  }

  function onFocusOut(event: FocusEvent) {
    if (!root?.contains(event.relatedTarget as Node | null)) open = false;
  }

  function onClick() {
    clearTimeout(timer);
    open = !open;
  }

  function onWindowKeydown(event: KeyboardEvent) {
    if (open && event.key === 'Escape') {
      open = false;
      button?.focus();
    }
  }

  function onWindowClick(event: MouseEvent) {
    if (open && !root?.contains(event.target as Node)) open = false;
  }
</script>

<svelte:window onkeydown={onWindowKeydown} onclick={onWindowClick} />

{#snippet heart(size: number)}
  <svg viewBox="0 0 16 16" width={size} height={size} aria-hidden="true" focusable="false">
    <path
      fill="currentColor"
      d="M7.66 14.92h-.01l-.02-.01A22 22 0 0 1 3.9 12.33C2.05 10.73 0 8.35 0 5.5 0 2.84 2.09 1 4.25 1 5.8 1 7.15 1.8 8 3.02 8.85 1.8 10.2 1 11.75 1 13.91 1 16 2.84 16 5.5c0 2.85-2.04 5.23-3.89 6.82a22 22 0 0 1-3.74 2.6l-.02.01a.75.75 0 0 1-.69 0Z"
    />
  </svg>
{/snippet}

{#snippet options()}
  <a class="option" href={SPONSORS_URL} target="_blank" rel="noopener noreferrer">
    <svg viewBox="0 0 16 16" width="22" height="22" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38l-.01-1.49c-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48l-.01 2.2c0 .21.15.46.55.38A8 8 0 0 0 16 8c0-4.42-3.58-8-8-8Z"
      />
    </svg>
    <span class="text">
      <strong>GitHub Sponsors</strong>
      <small>{i18n.t('navSupport.sponsorsNote')}</small>
    </span>
    <span class="visually-hidden">{i18n.t('footer.newTab')}</span>
  </a>
  <a class="option" href={COFFEE_URL} target="_blank" rel="noopener noreferrer">
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
      <path
        d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9Zm12 1.5h1.5a2.5 2.5 0 0 1 0 5H16M7.5 3.5v2.5M10.5 3.5v2.5M13.5 3.5v2.5"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
    <span class="text">
      <strong>Buy Coffee</strong>
      <small>{i18n.t('navSupport.coffeeNote')}</small>
    </span>
    <span class="visually-hidden">{i18n.t('footer.newTab')}</span>
  </a>
{/snippet}

<div
  class="nav-support"
  role="presentation"
  bind:this={root}
  onpointerenter={onPointerEnter}
  onpointerleave={onPointerLeave}
  onfocusin={onFocusIn}
  onfocusout={onFocusOut}
>
  <button
    type="button"
    class="pill"
    bind:this={button}
    aria-expanded={open}
    aria-controls="nav-support-panel"
    title={i18n.t('navSupport.title')}
    onclick={onClick}
  >
    <span class="heart">{@render heart(16)}</span>
    <span class="label">{i18n.t('navSupport.label')}</span>
  </button>
  <div id="nav-support-panel" class="panel" hidden={!open}>
    <p class="pitch">{i18n.t('navSupport.pitch')}</p>
    {@render options()}
  </div>
</div>

<section class="menu-support" aria-labelledby="menu-support-title">
  <h2 id="menu-support-title" class="menu-title">
    <span class="heart">{@render heart(14)}</span>
    {i18n.t('navSupport.label')}
  </h2>
  <p class="pitch">{i18n.t('navSupport.pitch')}</p>
  {@render options()}
</section>

<style>
  .nav-support {
    position: relative;
  }

  .pill {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.4rem;
    min-width: var(--control-h);
    height: var(--control-h);
    padding: 0 0.8rem;
    border: 1px solid var(--line-strong);
    border-radius: 999px;
    background: var(--surface);
    color: var(--ink);
    font-size: var(--step--1);
    font-weight: 600;
    cursor: pointer;
    transition: border-color 0.15s;
  }

  .pill:hover,
  .pill[aria-expanded='true'] {
    border-color: var(--accent);
  }

  .heart {
    display: inline-flex;
    color: var(--stamp);
  }

  .panel {
    position: absolute;
    z-index: 50;
    top: calc(100% + 0.5rem);
    right: 0;
    display: grid;
    gap: 0.5rem;
    width: min(20rem, calc(100vw - 2rem));
    padding: 1rem;
    border: 1px solid var(--line-strong);
    border-radius: var(--radius-bezel);
    background: var(--surface);
    box-shadow: var(--shadow);
    animation: drop 0.15s ease-out;
  }

  .panel[hidden] {
    display: none;
  }

  .pitch {
    margin: 0 0 0.25rem;
    color: var(--ink);
    font-weight: 600;
  }

  .option {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    min-height: 3.25rem;
    padding: 0.5rem 0.85rem;
    border: 1px solid var(--line-strong);
    border-radius: var(--radius-small);
    background: var(--bg);
    color: var(--ink);
    text-decoration: none;
    transition:
      border-color 0.15s,
      color 0.15s;
  }

  .option:hover {
    border-color: var(--accent);
    color: var(--accent-ink);
  }

  .option svg {
    flex: none;
  }

  .text {
    display: grid;
    line-height: 1.25;
  }

  .text small {
    color: var(--ink-muted);
    font-size: var(--step--1);
  }

  .menu-support {
    display: none;
  }

  @keyframes drop {
    from {
      opacity: 0;
      transform: translateY(-4px);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .panel {
      animation: none;
    }
  }

  @media (max-width: 1100px) {
    .pill {
      padding: 0;
    }

    .label {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
    }
  }

  @media (max-width: 1000px) {
    .nav-support {
      display: none;
    }

    .menu-support {
      display: grid;
      flex-basis: 100%;
      order: 1;
      gap: 0.5rem;
      margin-top: 1rem;
      padding-top: 1rem;
      border-top: 1px solid var(--line);
    }

    .menu-title {
      display: flex;
      align-items: center;
      gap: 0.4rem;
      margin: 0;
      font-size: var(--step-0);
    }
  }
</style>
