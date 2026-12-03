<!--
  The related pages as a slider of photo cards: on the home page all five
  data views, on an inner page the other four, before the footer. Each card
  is one link with the page's photograph, name and what it shows.
-->
<script lang="ts">
  import { useI18n } from '$lib/context';
  import { pathFor, type PageId } from '$lib/routes';
  import Carousel from './Carousel.svelte';
  import Photo from './Photo.svelte';

  let { current, headingId = 'next-steps' }: { current: PageId; headingId?: string } = $props();
  const i18n = $derived(useI18n());
  const IDS = ['map', 'registrations', 'electric', 'europe', 'mycar'] as const;
  const PHOTOS: Record<(typeof IDS)[number], string> = {
    map: 'page-map',
    registrations: 'page-registrations',
    electric: 'page-electric',
    europe: 'page-europe',
    mycar: 'page-my-car',
  };
  const others = $derived(IDS.filter((id) => id !== current));
</script>

<section class="next" aria-labelledby={headingId}>
  <Carousel label={i18n.t('home.nextTitle')} width="min(80%, 17rem)">
    {#snippet head()}
      <h2 id={headingId}>{i18n.t('home.nextTitle')}</h2>
      <p class="intro">{i18n.t('home.nextIntro')}</p>
    {/snippet}
    {#each others as id (id)}
      <li class="card">
        <div class="thumb">
          <Photo name={PHOTOS[id]} sizes="18rem" />
        </div>
        <div class="text">
          <a href={pathFor(id, i18n.locale)}>{i18n.t(`nav.${id}`)}</a>
          <span>{i18n.t(`home.next.${id}`)}</span>
        </div>
      </li>
    {/each}
  </Carousel>
</section>

<style>
  .next {
    margin-top: 3rem;
    padding-top: 1.5rem;
    border-top: 1px solid var(--line);
  }

  .intro {
    color: var(--ink-muted);
  }

  .card {
    position: relative;
    display: flex;
    flex-direction: column;
    height: 100%;
    overflow: hidden;
    border: 1px solid var(--line);
    border-radius: var(--radius-bezel);
    background: var(--surface);
    box-shadow: var(--shadow);
    transition:
      transform 0.15s,
      border-color 0.15s;
  }

  .card:hover,
  .card:focus-within {
    transform: translateY(-3px);
    border-color: var(--accent);
  }

  .thumb {
    aspect-ratio: 16 / 9;
    overflow: hidden;
    border-bottom: 3px solid var(--accent);
  }

  .text {
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
    padding: 0.9rem 1rem 1.1rem;
  }

  a {
    font-family: var(--font-display);
    font-size: var(--step-1);
    font-weight: 600;
    color: var(--ink);
    text-decoration: none;
  }

  a::after {
    content: '';
    position: absolute;
    inset: 0;
  }

  .card:hover a,
  a:focus-visible {
    color: var(--accent-ink);
    text-decoration: underline;
  }

  a:focus-visible {
    outline: none;
  }

  .card:focus-within {
    outline: 3px solid var(--focus);
    outline-offset: 2px;
  }

  span {
    color: var(--ink-muted);
    font-size: var(--step--1);
  }
</style>
