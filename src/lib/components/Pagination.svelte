<!--
  Pagination for a long table: "showing x-y of n", a page size choice of
  10, 25 or 50, previous and next, and numbered pages. The page and the size
  are bindable, so a page can keep them in the address.
-->
<script lang="ts">
  import { useI18n } from '$lib/context';
  import { formatNumber } from '$lib/format';

  let {
    total,
    page = $bindable(1),
    size = $bindable(10),
    label,
  }: { total: number; page: number; size: number; label: string } = $props();

  const i18n = $derived(useI18n());
  const pages = $derived(Math.max(1, Math.ceil(total / size)));
  const current = $derived(Math.min(Math.max(1, page), pages));
  const first = $derived(total === 0 ? 0 : (current - 1) * size + 1);
  const last = $derived(Math.min(total, current * size));
  const numbers = $derived.by(() => {
    const set = new Set([1, pages, current - 1, current, current + 1]);
    const list = [...set].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
    const out: (number | null)[] = [];
    list.forEach((n, i) => {
      if (i > 0 && n - list[i - 1] > 1) out.push(null);
      out.push(n);
    });
    return out;
  });

  function setSize(event: Event) {
    size = Number((event.currentTarget as HTMLSelectElement).value);
    page = 1;
  }
</script>

{#if total > 10}
  <div class="pager">
    <p class="range" aria-live="polite">
      {i18n.t('pager.showing', {
        from: formatNumber(i18n.locale, first),
        to: formatNumber(i18n.locale, last),
        total: formatNumber(i18n.locale, total),
      })}
    </p>
    <label class="size">
      {i18n.t('pager.size')}
      <select value={size} onchange={setSize}>
        {#each [10, 25, 50] as option (option)}
          <option value={option}>{option}</option>
        {/each}
      </select>
    </label>
    <nav aria-label={label}>
      <ul>
        <li>
          <button type="button" disabled={current <= 1} onclick={() => (page = current - 1)}>
            {i18n.t('pager.previous')}
          </button>
        </li>
        {#each numbers as n, i (n ?? `gap-${i}`)}
          <li>
            {#if n === null}
              <span class="gap" aria-hidden="true">…</span>
            {:else}
              <button
                type="button"
                aria-current={n === current ? 'page' : undefined}
                aria-label={i18n.t('pager.page', { n })}
                onclick={() => (page = n)}
              >
                {n}
              </button>
            {/if}
          </li>
        {/each}
        <li>
          <button type="button" disabled={current >= pages} onclick={() => (page = current + 1)}>
            {i18n.t('pager.next')}
          </button>
        </li>
      </ul>
    </nav>
  </div>
{/if}

<style>
  .pager {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.75rem 1.5rem;
    margin: 0.75rem 0 0;
    font-size: var(--step--1);
  }

  .range {
    margin: 0;
    color: var(--ink-muted);
  }

  .size {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    color: var(--ink-muted);
  }

  select {
    min-height: 44px;
    padding: 0 2.1rem 0 0.75rem;
    border: 1px solid var(--line);
    border-radius: var(--radius-small);
    background: var(--surface) var(--chevron) no-repeat right 0.6rem center / 1rem;
    color: var(--ink);
    appearance: none;
    cursor: pointer;
  }

  select:hover {
    border-color: var(--accent);
  }

  nav {
    margin-left: auto;
  }

  ul {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem;
    list-style: none;
    margin: 0;
    padding: 0;
  }

  button {
    min-width: 44px;
    min-height: 44px;
    padding: 0 0.75rem;
    border: 1px solid var(--line);
    border-radius: var(--radius-small);
    background: var(--surface-2);
    color: var(--ink);
    cursor: pointer;
    transition:
      border-color 0.15s,
      background-color 0.15s;
  }

  button:hover:not(:disabled) {
    border-color: var(--accent);
  }

  button[aria-current='page'] {
    background: var(--accent);
    border-color: var(--accent);
    color: var(--on-accent);
    font-weight: 600;
  }

  button:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }

  .gap {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    padding: 0 0.25rem;
  }
</style>
