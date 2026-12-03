<!--
  The Fleetscope mark: a folded atlas sheet in three panels with a marker on
  it, drawn inline so it takes the theme's colours.
-->
<script lang="ts">
  let { size = 32 }: { size?: number } = $props();
</script>

<svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true" focusable="false">
  <path d="M4 8.5 11.5 6v18L4 26.5Z" fill="var(--accent)" />
  <path d="M11.5 6 20.5 8.5v18L11.5 24Z" fill="var(--ramp-2)" />
  <path d="M20.5 8.5 28 6v18l-7.5 2.5Z" fill="var(--accent)" />
  <path
    d="M4 8.5 11.5 6l9 2.5L28 6v18l-7.5 2.5-9-2.5L4 26.5Z"
    fill="none"
    stroke="var(--ink)"
    stroke-width="1.6"
    stroke-linejoin="round"
  />
  <circle cx="16" cy="14.5" r="3" fill="var(--stamp)" stroke="var(--ink)" stroke-width="1.4" />
</svg>
