<!--
  One register field: a label, a large figure and an optional line
  beneath it for the comparison or the period.
-->
<script lang="ts">
  import type { Snippet } from 'svelte';

  let { label, value, detail }: { label: string; value: string; detail?: Snippet } = $props();
</script>

<div class="readout">
  <span class="label">{label}</span>
  <span class="value num">{value}</span>
  {#if detail}
    <span class="detail">{@render detail()}</span>
  {/if}
</div>

<style>
  .readout {
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
    min-width: 0;
  }

  .label {
    font-size: var(--step--1);
    color: var(--ink-muted);
  }

  .value {
    font-size: clamp(1.6rem, 4vw, 2.2rem);
    font-weight: 700;
    color: var(--ink);
    line-height: 1.05;
    font-variant-numeric: tabular-nums;
  }

  .detail {
    font-size: var(--step--1);
    color: var(--ink-muted);
  }
</style>
