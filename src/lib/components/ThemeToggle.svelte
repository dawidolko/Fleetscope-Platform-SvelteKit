<!--
  Theme switch. The choice is stored on the device; without one the page
  follows the system preference, which the inline script in app.html applies
  before the first paint.
-->
<script lang="ts">
  import { onMount } from 'svelte';
  import { useI18n } from '$lib/context';

  const i18n = $derived(useI18n());
  let dark = $state(true);

  onMount(() => {
    dark = document.documentElement.getAttribute('data-theme') !== 'light';
  });

  function toggle() {
    dark = !dark;
    const theme = dark ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('fleetscope-theme', theme);
    } catch {
      return;
    }
  }
</script>

<button type="button" class="theme" aria-pressed={dark} onclick={toggle}>
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
    <path d="M12 3a9 9 0 1 0 9 9 7 7 0 0 1-9-9z" fill="currentColor" opacity={dark ? 1 : 0.35} />
  </svg>
  <span>{i18n.t('theme.dark')}</span>
</button>

<style>
  .theme {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    height: var(--control-h);
    padding: 0 0.8rem;
    border-radius: var(--radius-small);
    border: 1px solid var(--line-strong);
    background: var(--surface);
    color: var(--ink);
    cursor: pointer;
    font-size: var(--step--1);
    font-weight: 600;
  }

  .theme:hover {
    border-color: var(--accent);
  }

  .theme :global(svg) {
    color: var(--accent-ink);
  }

  @media (max-width: 1100px) and (min-width: 1001px) {
    .theme {
      padding: 0 0.7rem;
    }

    .theme span {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
    }
  }

  .theme:active {
    background: var(--surface-2);
  }
</style>
