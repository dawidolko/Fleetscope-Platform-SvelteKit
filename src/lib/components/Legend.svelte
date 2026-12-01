<!--
  The colour key for a map: one swatch per class with its value range, and a
  swatch for areas without data.
-->
<script lang="ts">
  import type { Classes } from '$lib/classify';
  import { useI18n } from '$lib/context';

  let { classes, format }: { classes: Classes; format: (value: number) => string } = $props();
  const i18n = $derived(useI18n());
  const rows = $derived(
    classes.breaks.length === 0
      ? []
      : [classes.min, ...classes.breaks].map((from, index, list) => ({
          step: index + 1,
          from,
          to: index + 1 < list.length ? list[index + 1] : classes.max,
        })),
  );
</script>

<ul class="legend" aria-label={i18n.t('map.legend')}>
  {#each rows as row (row.step)}
    <li>
      <span class="swatch" style={`background: var(--ramp-${row.step})`}></span>
      <span class="num">{format(row.from)} – {format(row.to)}</span>
    </li>
  {/each}
  <li>
    <span class="swatch" style="background: var(--ramp-none)"></span>
    <span>{i18n.t('map.noData')}</span>
  </li>
</ul>

<style>
  .legend {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem 1rem;
    font-size: var(--step--1);
    color: var(--ink-muted);
  }

  li {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
  }

  .swatch {
    width: 1.4rem;
    height: 0.85rem;
    border-radius: 3px;
    border: 1px solid var(--line);
  }
</style>
