<!--
  A tiny line chart for a stat tile. It is decoration next to the number, so
  it is hidden from assistive technology; the figures are in the table below.
-->
<script lang="ts">
  let { values, height = 36 }: { values: number[]; height?: number } = $props();

  const points = $derived.by(() => {
    if (values.length < 2) return '';
    const min = Math.min(...values);
    const span = Math.max(...values) - min || 1;
    return values
      .map(
        (v, i) =>
          `${((i / (values.length - 1)) * 200).toFixed(1)},${(height - 3 - ((v - min) / span) * (height - 6)).toFixed(1)}`,
      )
      .join(' ');
  });
</script>

<svg
  viewBox={`0 0 200 ${height}`}
  preserveAspectRatio="none"
  width="100%"
  {height}
  aria-hidden="true"
  focusable="false"
>
  <polyline
    {points}
    fill="none"
    stroke="var(--accent)"
    stroke-width="2"
    vector-effect="non-scaling-stroke"
    stroke-linejoin="round"
  />
</svg>
