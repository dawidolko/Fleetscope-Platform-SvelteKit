<!--
  A warning lamp for a data source that is not connected or not responding.
  The lamp is decoration; the message next to it carries the meaning, so the
  state never depends on colour alone.
-->
<script lang="ts">
  import type { Snippet } from 'svelte';

  let { tone = 'warn', children }: { tone?: 'warn' | 'ok'; children: Snippet } = $props();
</script>

<div class="lamp-row" role="status">
  <svg class="lamp {tone}" viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
    <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2" />
    {#if tone === 'warn'}
      <path d="M12 6v8" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" />
      <circle cx="12" cy="17.5" r="1.5" fill="currentColor" />
    {:else}
      <path
        d="M7 12.5l3.2 3.2L17 9"
        fill="none"
        stroke="currentColor"
        stroke-width="2.4"
        stroke-linecap="round"
      />
    {/if}
  </svg>
  <div class="text">{@render children()}</div>
</div>

<style>
  .lamp-row {
    display: flex;
    gap: 0.85rem;
    align-items: flex-start;
    padding: 1rem 1.1rem;
    border: 1px dashed var(--line);
    border-radius: var(--radius-small);
    background: var(--surface);
  }

  .lamp {
    flex: none;
  }

  .lamp.warn {
    color: var(--accent-ink);
  }

  .lamp.ok {
    color: var(--charge);
  }

  .text :global(p) {
    margin: 0 0 0.35rem;
  }

  .text :global(p:last-child) {
    margin-bottom: 0;
  }
</style>
