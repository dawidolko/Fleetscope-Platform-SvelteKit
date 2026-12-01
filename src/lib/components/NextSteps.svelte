<!--
  The strip of related pages that closes every inner page, before the footer.
-->
<script lang="ts">
  import { useI18n } from '$lib/context';
  import { pathFor, type PageId } from '$lib/routes';

  let { current }: { current: PageId } = $props();
  const i18n = $derived(useI18n());
  const IDS = ['map', 'registrations', 'electric', 'europe', 'mycar'] as const;
  const others = $derived(IDS.filter((id) => id !== current));
</script>

<section class="next" aria-labelledby="next-steps">
  <h2 id="next-steps">{i18n.t('home.nextTitle')}</h2>
  <ul>
    {#each others as id (id)}
      <li>
        <a href={pathFor(id, i18n.locale)}>{i18n.t(`nav.${id}`)}</a>
        <span>{i18n.t(`home.next.${id}`)}</span>
      </li>
    {/each}
  </ul>
</section>

<style>
  .next {
    margin-top: 3rem;
    padding-top: 1.5rem;
    border-top: 1px solid var(--line);
  }

  ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 0.75rem;
  }

  li {
    display: flex;
    flex-direction: column;
    padding: 0.85rem 1rem;
    border: 1px solid var(--line);
    border-left: 3px solid var(--amber);
    border-radius: var(--radius-small);
    background: var(--surface);
    transition:
      transform 0.15s,
      border-color 0.15s;
  }

  li:hover,
  li:focus-within {
    transform: translateY(-2px);
    border-color: var(--amber);
  }

  a {
    font-family: var(--font-display);
    font-size: var(--step-1);
    font-weight: 600;
  }

  span {
    color: var(--ink-muted);
    font-size: var(--step--1);
  }
</style>
