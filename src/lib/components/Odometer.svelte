<!--
  A figure written into the comb boxes of an official form: one digit per
  box, grouped by thousands. The plain number is given to screen readers once.
-->
<script lang="ts">
  let { value, label }: { value: number; label: string } = $props();
  const groups = $derived(
    Math.round(value)
      .toString()
      .replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
      .split(' '),
  );
</script>

<div class="odometer">
  <span class="visually-hidden">{label}</span>
  <span class="drums" aria-hidden="true">
    {#each groups as group, g (g)}
      <span class="group">
        {#each group.split('') as digit, d (d)}
          <span class="digit num">{digit}</span>
        {/each}
      </span>
    {/each}
  </span>
</div>

<style>
  .drums {
    display: inline-flex;
    gap: 0.5rem;
    flex-wrap: wrap;
  }

  .group {
    display: inline-flex;
    border: 1.5px solid var(--line-strong);
    border-radius: 2px;
    background: var(--surface);
  }

  .digit {
    display: inline-grid;
    place-items: center;
    width: 1.15em;
    height: 1.55em;
    font-size: clamp(1.3rem, 4vw, 1.9rem);
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    color: var(--ink);
    background: linear-gradient(transparent 70%, var(--accent-soft) 70%);
  }

  .digit + .digit {
    border-left: 1px solid var(--line);
  }
</style>
