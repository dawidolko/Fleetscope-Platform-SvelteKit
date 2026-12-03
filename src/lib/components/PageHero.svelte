<!--
  The photographic header of every inner page: a full-width photograph under
  a dark wash, the data date as a rubber stamp, the page title and
  lead, optional actions, and up to four live figures read from the page's
  own data. The photograph loads first (it is the largest paint), and the
  figures sit on paper register cards so their contrast never depends on the photo.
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
    figures?: { label: string; value: string; detail?: string; code?: string }[];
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
        <p class="kicker stamp-mark">{kicker}</p>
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
            <dt>
              {#if figure.code}<span class="code" aria-hidden="true">{figure.code}</span>
              {/if}{figure.label}
            </dt>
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
    color: #f3f6f8;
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
        rgb(11 22 30 / 0.94) 0%,
        rgb(11 22 30 / 0.82) 50%,
        rgb(11 22 30 / 0.58) 100%
      ),
      linear-gradient(0deg, rgb(11 22 30 / 0.55), transparent 40%);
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
    margin: 0 0 1.2rem;
    max-width: 100%;
    color: #ffb4a8;
    background: rgb(11 22 30 / 0.55);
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
    background: rgb(11 22 30 / 0.75);
    color: #fff;
    border-color: rgb(255 255 255 / 0.6);
  }

  .actions :global(.button:hover) {
    color: #fff;
    border-color: #8fe0da;
  }

  .actions :global(.button:first-child) {
    background: #8fe0da;
    color: #06201f;
    border-color: #8fe0da;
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
    gap: 0.35rem;
    min-width: 0;
    padding: 0.75rem 0.9rem 0.8rem;
    border-top: 4px solid #0f6b70;
    border-radius: 2px 2px 6px 6px;
    background: #f4f6f8;
    color: #15212c;
    box-shadow: 0 10px 24px -14px rgb(0 0 0 / 0.6);
  }

  dt {
    padding-bottom: 0.35rem;
    border-bottom: 1px solid #c3cbd3;
    color: #3f4b58;
    font-size: var(--step--1);
    font-weight: 600;
    line-height: 1.35;
  }

  dt :global(.code) {
    color: #0b5a5f;
    margin-right: 0.2rem;
  }

  dd {
    margin: 0;
  }

  dd.num {
    color: #15212c;
    font-size: clamp(1.4rem, 2.4vw, 1.85rem);
    font-weight: 700;
    line-height: 1.1;
    font-variant-numeric: tabular-nums;
    overflow-wrap: anywhere;
  }

  .detail {
    color: #0b5a5f;
    font-size: var(--step--1);
    font-weight: 600;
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
</style>
