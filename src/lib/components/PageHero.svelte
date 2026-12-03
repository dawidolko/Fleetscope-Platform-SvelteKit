<!--
  The photographic header of every inner page: a full-width photograph under
  a dark wash, the data stamp as a pill with a live lamp, the page title and
  lead, optional actions, and up to four live figures read from the page's
  own data. The photograph loads first (it is the largest paint), and the
  figures sit on solid panels so their contrast never depends on the photo.
-->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import Photo from './Photo.svelte';

  let {
    photo,
    title,
    lead,
    kicker = '',
    figures = [],
    position = '50% 50%',
    actions,
  }: {
    photo: string;
    title: string;
    lead: string;
    kicker?: string;
    figures?: { label: string; value: string; detail?: string }[];
    position?: string;
    actions?: Snippet;
  } = $props();
</script>

<svelte:head>
  <link
    rel="preload"
    as="image"
    type="image/avif"
    imagesrcset={`/img/${photo}-640.avif 640w, /img/${photo}-1024.avif 1024w, /img/${photo}-1600.avif 1600w`}
    imagesizes="100vw"
    fetchpriority="high"
  />
</svelte:head>

<header class="page-hero" style={`--photo-position: ${position}`}>
  <div class="photo">
    <Photo name={photo} alt="" priority />
  </div>
  <div class="wrap inner" class:with-figures={figures.length > 0}>
    <div class="text">
      {#if kicker}
        <p class="kicker"><span class="lamp" aria-hidden="true"></span>{kicker}</p>
      {/if}
      <h1>{title}</h1>
      <p class="lead">{lead}</p>
      {#if actions}
        <div class="actions">{@render actions()}</div>
      {/if}
    </div>
    {#if figures.length}
      <dl class="figures">
        {#each figures as figure (figure.label)}
          <div class="figure">
            <dt>{figure.label}</dt>
            <dd class="num">{figure.value}</dd>
            {#if figure.detail}
              <dd class="detail">{figure.detail}</dd>
            {/if}
          </div>
        {/each}
      </dl>
    {/if}
  </div>
</header>

<style>
  .page-hero {
    position: relative;
    isolation: isolate;
    color: #f4f5f6;
    overflow: hidden;
  }

  .photo {
    position: absolute;
    inset: 0;
    z-index: -2;
  }

  .photo :global(img) {
    object-position: var(--photo-position);
  }

  .page-hero::after {
    content: '';
    position: absolute;
    inset: 0;
    z-index: -1;
    background:
      linear-gradient(
        90deg,
        rgb(14 15 17 / 0.93) 0%,
        rgb(14 15 17 / 0.8) 50%,
        rgb(14 15 17 / 0.55) 100%
      ),
      linear-gradient(0deg, rgb(14 15 17 / 0.55), transparent 40%);
  }

  .inner {
    display: grid;
    gap: 1.75rem 2.5rem;
    padding-block: clamp(2.25rem, 6vw, 4.25rem) clamp(2rem, 5vw, 3.5rem);
  }

  .inner.with-figures {
    grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
    align-items: end;
  }

  .kicker {
    display: inline-flex;
    align-items: center;
    gap: 0.55rem;
    margin: 0 0 1.1rem;
    padding: 0.3rem 0.85rem 0.3rem 0.7rem;
    border: 1px solid rgb(255 255 255 / 0.35);
    border-radius: 999px;
    background: rgb(14 15 17 / 0.6);
    color: #eceef0;
    font-size: var(--step--1);
    max-width: 100%;
  }

  .lamp {
    flex: none;
    width: 0.55rem;
    height: 0.55rem;
    border-radius: 50%;
    background: #ffb53a;
    box-shadow: 0 0 0 0 rgb(255 181 58 / 0.6);
    animation: lamp 2.4s ease-out 3;
  }

  h1 {
    color: #fff;
    margin-bottom: 0.4em;
    max-width: 18ch;
    text-wrap: balance;
  }

  .lead {
    color: #e3e6e9;
    margin-bottom: 0;
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
    margin-top: 1.5rem;
  }

  .actions :global(.button) {
    background: rgb(14 15 17 / 0.75);
    color: #fff;
    border-color: rgb(255 255 255 / 0.55);
  }

  .actions :global(.button:first-child) {
    background: #ffb53a;
    color: #1a1406;
    border-color: #ffb53a;
  }

  .figures {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.6rem;
    margin: 0;
  }

  .figure {
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
    min-width: 0;
    padding: 0.9rem 1rem;
    border: 1px solid rgb(255 255 255 / 0.16);
    border-top: 3px solid #ffb53a;
    border-radius: 10px;
    background: #17191d;
  }

  dt {
    order: 2;
    color: #c9cdd2;
    font-size: var(--step--1);
    line-height: 1.35;
  }

  dd {
    margin: 0;
  }

  dd.num {
    order: 1;
    color: #fff;
    font-size: clamp(1.45rem, 2.6vw, 2rem);
    font-weight: 700;
    line-height: 1.1;
    overflow-wrap: anywhere;
  }

  .detail {
    order: 3;
    color: #ffcf7d;
    font-size: var(--step--1);
  }

  @keyframes lamp {
    0% {
      box-shadow: 0 0 0 0 rgb(255 181 58 / 0.6);
    }
    70%,
    100% {
      box-shadow: 0 0 0 0.5rem rgb(255 181 58 / 0);
    }
  }

  @media (max-width: 900px) {
    .inner.with-figures {
      grid-template-columns: minmax(0, 1fr);
    }
  }

  @media (max-width: 420px) {
    .figure {
      padding: 0.75rem;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .lamp {
      animation: none;
    }
  }
</style>
