<!--
  An odometer readout: each digit of a whole number in its own drum window,
  grouped by thousands. The plain number is given to screen readers once.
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
    gap: 0.45rem;
    flex-wrap: wrap;
  }

  .group {
    display: inline-flex;
    gap: 2px;
  }

  .digit {
    display: inline-grid;
    place-items: center;
    width: 1.35em;
    height: 1.75em;
    font-size: clamp(1.3rem, 4vw, 1.9rem);
    font-weight: 600;
    color: var(--ink);
    background: linear-gradient(var(--surface-2), var(--bg) 50%, var(--surface-2));
    border: 1px solid var(--line);
    border-radius: 4px;
  }
</style>
