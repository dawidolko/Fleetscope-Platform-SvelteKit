<!--
  The Fleetscope mark: a quarter dial with its needle, drawn inline so it
  takes the theme's colours.
-->
<script lang="ts">
  let { size = 32 }: { size?: number } = $props();
</script>

<svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true" focusable="false">
  <circle cx="16" cy="16" r="14" fill="none" stroke="var(--line)" stroke-width="2" />
  <path
    d="M6.1 22.5A11 11 0 1 1 25.9 22.5"
    fill="none"
    stroke="var(--amber)"
    stroke-width="2.5"
    stroke-linecap="round"
  />
  <line
    x1="16"
    y1="16"
    x2="23.5"
    y2="9"
    stroke="var(--ink)"
    stroke-width="2.5"
    stroke-linecap="round"
  />
  <circle cx="16" cy="16" r="2.6" fill="var(--amber)" />
</svg>
