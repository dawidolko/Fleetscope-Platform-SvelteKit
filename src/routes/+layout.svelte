<!--
  The shell around every page: fonts and global styles, the skip link, the
  header, the main landmark and the footer. With ?embed=1 in the address the
  header and footer are hidden, so a view can be placed in an iframe.
-->
<script lang="ts">
  import '@fontsource/barlow/400.css';
  import '@fontsource/barlow/500.css';
  import '@fontsource/barlow/600.css';
  import '@fontsource/barlow-semi-condensed/500.css';
  import '@fontsource/barlow-semi-condensed/600.css';
  import '@fontsource/barlow-semi-condensed/700.css';
  import '../app.css';
  import { onMount, type Snippet } from 'svelte';
  import { onNavigate } from '$app/navigation';
  import Header from '$lib/components/Header.svelte';
  import Footer from '$lib/components/Footer.svelte';
  import { useI18n } from '$lib/context';

  let { children }: { children: Snippet } = $props();
  const i18n = $derived(useI18n());

  onNavigate((navigation) => {
    if (
      !document.startViewTransition ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    return new Promise((resolve) => {
      document.startViewTransition(async () => {
        resolve();
        await navigation.complete;
      });
    });
  });

  onMount(() => {
    if (new URLSearchParams(window.location.search).get('embed') === '1') {
      document.documentElement.classList.add('embed');
    }
  });
</script>

<a class="skip" href="#main">{i18n.t('nav.skip')}</a>
<Header />
<main id="main" tabindex="-1">
  {@render children()}
</main>
<Footer />

<style>
  .skip {
    position: absolute;
    left: 1rem;
    top: -4rem;
    z-index: 100;
    padding: 0.75rem 1rem;
    background: var(--amber);
    color: var(--on-amber);
    font-weight: 600;
    border-radius: var(--radius-small);
  }

  .skip:focus {
    top: 1rem;
  }

  main {
    display: block;
    outline: none;
  }

  :global(html.embed .site-header),
  :global(html.embed .site-footer),
  :global(html.embed .skip) {
    display: none;
  }
</style>
