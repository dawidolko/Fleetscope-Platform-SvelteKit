<!--
  Site header: the mark, the main navigation, the support pill, the language
  switch and the theme switch. Up to 1000 px the navigation folds into a menu button. The
  language link reloads the page, so <html lang> and the accessibility panel
  switch language with it.
-->
<script lang="ts">
  import { page } from '$app/state';
  import { afterNavigate } from '$app/navigation';
  import { useI18n } from '$lib/context';
  import { NAV, PAGES, findPage, pathFor } from '$lib/routes';
  import Logo from './Logo.svelte';
  import ThemeToggle from './ThemeToggle.svelte';
  import NavSupport from './NavSupport.svelte';

  const i18n = $derived(useI18n());
  const current = $derived(findPage(page.url.pathname));
  const other = $derived(i18n.locale === 'pl' ? 'en' : 'pl');
  const otherPath = $derived(current ? PAGES[current.id][other] : pathFor('home', other));
  let open = $state(false);
  let toggle: HTMLButtonElement | undefined = $state();
  let nav: HTMLElement | undefined = $state();

  afterNavigate(() => {
    open = false;
  });

  function onKeydown(event: KeyboardEvent) {
    if (!open) return;
    if (event.key === 'Escape') {
      open = false;
      toggle?.focus();
      return;
    }
    if (event.key !== 'Tab' || !nav || !toggle) return;
    const items = [toggle, ...nav.querySelectorAll<HTMLElement>('a[href], button')];
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
</script>

<svelte:window onkeydown={onKeydown} />

<header class="site-header">
  <div class="wrap bar">
    <a class="brand" href={pathFor('home', i18n.locale)}>
      <Logo />
      <span class="name">Fleetscope</span>
    </a>
    <button
      type="button"
      class="menu"
      bind:this={toggle}
      aria-expanded={open}
      aria-controls="site-nav"
      onclick={() => (open = !open)}
    >
      {i18n.t(open ? 'nav.close' : 'nav.menu')}
    </button>
    <nav id="site-nav" bind:this={nav} class:open aria-label={i18n.t('nav.label')}>
      <ul>
        {#each NAV as id (id)}
          <li>
            <a
              href={pathFor(id, i18n.locale)}
              aria-current={current?.id === id ? 'page' : undefined}
              onclick={() => (open = false)}
            >
              {i18n.t(`nav.${id}`)}
            </a>
          </li>
        {/each}
      </ul>
      <div class="tools">
        <NavSupport />
        <a class="lang" href={otherPath} hreflang={other} lang={other} data-sveltekit-reload>
          {other.toUpperCase()}<span class="visually-hidden">: {i18n.t('nav.switchLanguage')}</span>
        </a>
        <ThemeToggle />
      </div>
    </nav>
  </div>
</header>

<style>
  .site-header {
    border-bottom: 1px solid var(--line);
    background: var(--surface);
  }

  .bar {
    display: flex;
    align-items: center;
    gap: 1rem;
    min-height: 64px;
    flex-wrap: wrap;
  }

  .brand {
    display: inline-flex;
    align-items: center;
    gap: 0.55rem;
    color: var(--ink);
    text-decoration: none;
    min-height: 44px;
  }

  .name {
    font-family: var(--font-display);
    font-weight: 700;
    font-size: var(--step-1);
    letter-spacing: 0.02em;
  }

  nav {
    display: flex;
    align-items: center;
    gap: 1rem;
    margin-left: auto;
  }

  ul {
    display: flex;
    gap: 0.25rem;
    list-style: none;
    margin: 0;
    padding: 0;
  }

  ul a {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    padding: 0 0.7rem;
    color: var(--ink);
    text-decoration: none;
    border-bottom: 3px solid transparent;
  }

  ul a:hover {
    border-bottom-color: var(--line);
  }

  ul a[aria-current='page'] {
    border-bottom-color: var(--accent);
    color: var(--accent-ink);
  }

  .tools {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .lang {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: var(--control-h);
    height: var(--control-h);
    padding: 0 0.6rem;
    border: 1px solid var(--line-strong);
    border-radius: var(--radius-small);
    background: var(--surface);
    color: var(--ink);
    text-decoration: none;
    font-weight: 700;
    font-size: var(--step--1);
    letter-spacing: 0.04em;
  }

  .lang:hover {
    border-color: var(--accent);
    color: var(--accent-ink);
  }

  .menu {
    display: none;
    margin-left: auto;
    height: var(--control-h);
    padding: 0 1rem;
    border: 1px solid var(--line-strong);
    border-radius: var(--radius-small);
    background: var(--surface);
    font-weight: 600;
    cursor: pointer;
  }

  .menu:hover {
    border-color: var(--accent);
  }

  @media (max-width: 1100px) {
    .bar {
      gap: 0.75rem;
    }

    nav {
      gap: 0.5rem;
    }

    ul a {
      padding: 0 0.45rem;
    }
  }

  @media (max-width: 1000px) {
    .menu {
      display: inline-flex;
      align-items: center;
    }

    nav {
      display: none;
      width: 100%;
      flex-direction: column;
      align-items: stretch;
      padding-bottom: 1rem;
    }

    nav.open {
      display: flex;
    }

    ul {
      flex-direction: column;
    }

    ul a {
      border-bottom: 0;
      border-left: 3px solid transparent;
      width: 100%;
    }

    ul a[aria-current='page'] {
      border-left-color: var(--accent);
    }

    .tools {
      flex-wrap: wrap;
    }
  }
</style>
