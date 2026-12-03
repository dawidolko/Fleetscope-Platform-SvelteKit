<!--
  The speedometer dial: a 240-degree scale with an amber needle for the
  reading and an optional white notch for a reference value (the EU average).
  The needle sweeps up from zero once when the page loads, unless the reader
  prefers reduced motion. The figure is also given as text, so the drawing is
  decoration for screen readers.
-->
<script lang="ts">
  import { onMount } from 'svelte';

  let {
    value,
    max,
    reference = null,
    readout,
    caption,
    referenceLabel = '',
    ticks = 5,
    tickFormat,
  }: {
    value: number;
    max: number;
    reference?: number | null;
    readout: string;
    caption: string;
    referenceLabel?: string;
    ticks?: number;
    tickFormat: (value: number) => string;
  } = $props();

  const cx = 160;
  const cy = 160;
  const radius = 128;
  const start = -120;
  const sweep = 240;

  const angleOf = (v: number) => start + (sweep * Math.min(Math.max(v, 0), max)) / max;
  const point = (angle: number, r: number) => {
    const rad = (angle * Math.PI) / 180;
    return { x: cx + r * Math.sin(rad), y: cy - r * Math.cos(rad) };
  };
  const arc = (from: number, to: number, r: number) => {
    const a = point(from, r);
    const b = point(to, r);
    const large = to - from > 180 ? 1 : 0;
    return `M ${a.x.toFixed(2)} ${a.y.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${b.x.toFixed(2)} ${b.y.toFixed(2)}`;
  };

  const needleAngle = $derived(angleOf(value));
  const majors = $derived(Array.from({ length: ticks + 1 }, (_, i) => (max / ticks) * i));
  const minors = $derived(
    Array.from({ length: ticks * 4 + 1 }, (_, i) => (max / (ticks * 4)) * i).filter(
      (_, i) => i % 4 !== 0,
    ),
  );

  let needle: SVGGElement | undefined = $state();

  onMount(() => {
    if (!needle || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    needle.animate(
      [{ transform: `rotate(${start}deg)` }, { transform: `rotate(${needleAngle}deg)` }],
      { duration: 1600, easing: 'cubic-bezier(0.22, 0.9, 0.24, 1)' },
    );
  });
</script>

<figure class="dial">
  <svg viewBox="0 0 320 316" aria-hidden="true" focusable="false">
    <circle {cx} {cy} r="150" class="face" />
    <path d={arc(start, start + sweep, radius)} class="track" />
    <path d={arc(start, needleAngle, radius)} class="reading" />
    {#each minors as tick (tick)}
      {@const a = point(angleOf(tick), radius - 14)}
      {@const b = point(angleOf(tick), radius - 6)}
      <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} class="minor" />
    {/each}
    {#each majors as tick (tick)}
      {@const a = point(angleOf(tick), radius - 20)}
      {@const b = point(angleOf(tick), radius - 4)}
      {@const label = point(angleOf(tick), radius - 40)}
      <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} class="major" />
      <text x={label.x} y={label.y + 6} class="tick-label">{tickFormat(tick)}</text>
    {/each}
    {#if reference !== null}
      {@const r1 = point(angleOf(reference), radius + 4)}
      {@const r2 = point(angleOf(reference), radius + 18)}
      <line x1={r1.x} y1={r1.y} x2={r2.x} y2={r2.y} class="reference" />
    {/if}
    <g bind:this={needle} class="needle" style={`transform: rotate(${needleAngle}deg)`}>
      <path d={`M ${cx - 4} ${cy + 18} L ${cx} ${cy - radius + 10} L ${cx + 4} ${cy + 18} Z`} />
    </g>
    <circle {cx} {cy} r="11" class="hub" />
  </svg>
  <figcaption>
    <span class="readout num">{readout}</span>
    <span class="caption">{caption}</span>
    {#if reference !== null && referenceLabel}
      <span class="ref-label"><span class="notch" aria-hidden="true"></span>{referenceLabel}</span>
    {/if}
  </figcaption>
</figure>

<style>
  .dial {
    position: relative;
    margin: 0;
    width: 100%;
    max-width: 420px;
  }

  svg {
    display: block;
    width: 100%;
    height: auto;
  }

  .face {
    fill: var(--surface);
    stroke: var(--line);
    stroke-width: 2;
  }

  .track {
    fill: none;
    stroke: var(--surface-2);
    stroke-width: 10;
    stroke-linecap: round;
  }

  .reading {
    fill: none;
    stroke: var(--accent);
    stroke-width: 10;
    stroke-linecap: round;
  }

  .minor {
    stroke: var(--ink-muted);
    stroke-width: 1.5;
  }

  .major {
    stroke: var(--ink);
    stroke-width: 3;
  }

  .tick-label {
    fill: var(--ink-muted);
    font-family: var(--font-body);
    font-size: 16px;
    font-variant-numeric: tabular-nums;
    text-anchor: middle;
  }

  .reference {
    stroke: var(--ink);
    stroke-width: 4;
    stroke-linecap: round;
  }

  .needle {
    transform-origin: 160px 160px;
    fill: var(--accent);
  }

  .hub {
    fill: var(--bg);
    stroke: var(--accent);
    stroke-width: 4;
  }

  figcaption {
    position: absolute;
    left: 0;
    right: 0;
    top: 62%;
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: 0.1rem;
  }

  .readout {
    font-size: clamp(1.8rem, 5.4vw, 2.3rem);
    font-weight: 700;
    color: var(--ink);
    line-height: 1;
    font-variant-numeric: tabular-nums;
  }

  .caption {
    font-size: var(--step--1);
    color: var(--ink-muted);
    max-width: 22ch;
  }

  .ref-label {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    font-size: var(--step--1);
    color: var(--ink);
  }

  .notch {
    display: inline-block;
    width: 4px;
    height: 14px;
    background: var(--ink);
    border-radius: 2px;
  }
</style>
