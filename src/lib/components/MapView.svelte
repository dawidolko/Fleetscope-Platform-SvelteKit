<!--
  Choropleth map drawn with MapLibre GL from a local GeoJSON outline file, with
  no base map and no tile server. Each area is coloured by its class; a click
  selects it. The map is a pointer convenience: every page that shows one also
  has a table with the same figures and a keyboard way to select an area, so
  the canvas itself is hidden from assistive technology.
-->
<script lang="ts">
  import { onMount } from 'svelte';
  import type { Map as MapLibreMap } from 'maplibre-gl';
  import { rampColor, readVar, type Classes } from '$lib/classify';

  let {
    outline,
    values,
    names = {},
    classes,
    selected = null,
    onselect,
    format,
    label,
    height = 460,
  }: {
    outline: string;
    values: Record<string, number | null>;
    names?: Record<string, string>;
    classes: Classes;
    selected?: string | null;
    onselect?: (id: string) => void;
    format: (value: number | null) => string;
    label: string;
    height?: number;
  } = $props();

  let container: HTMLDivElement | undefined = $state();
  let map: MapLibreMap | undefined = $state();
  let ready = $state(false);
  let failed = $state(false);
  let hover: { name: string; value: string; x: number; y: number } | null = $state(null);
  let featureNames: Record<string, string> = {};

  function fillExpression() {
    const pairs: string[] = [];
    for (const [id, value] of Object.entries(values)) {
      pairs.push(id, rampColor(classes.step(value)));
    }
    return pairs.length
      ? ['match', ['get', 'id'], ...pairs, rampColor(0)]
      : ['literal', rampColor(0)];
  }

  function paint() {
    if (!map || !ready) return;
    map.setPaintProperty('background', 'background-color', readVar('--surface'));
    map.setPaintProperty('areas', 'fill-color', fillExpression() as never);
    map.setPaintProperty('borders', 'line-color', readVar('--map-line'));
    map.setPaintProperty('selected', 'line-color', readVar('--ink'));
    map.setFilter('selected', ['==', ['get', 'id'], selected ?? '']);
  }

  $effect(() => {
    void values;
    void classes;
    void selected;
    paint();
  });

  onMount(() => {
    let observer: MutationObserver | undefined;
    let disposed = false;
    (async () => {
      try {
        const [maplibregl, geojson, worker] = await Promise.all([
          import('maplibre-gl'),
          fetch(outline).then((response) => response.json()),
          import('maplibre-gl/dist/maplibre-gl-worker.mjs?url'),
          import('maplibre-gl/dist/maplibre-gl.css'),
        ]);
        if (disposed || !container) return;
        maplibregl.setWorkerUrl(worker.default);
        for (const feature of geojson.features) {
          featureNames[feature.properties.id] =
            names[feature.properties.id] ?? feature.properties.name;
        }
        const bounds = new maplibregl.LngLatBounds();
        const extend = (coords: unknown): void => {
          if (typeof (coords as number[])[0] === 'number') {
            bounds.extend(coords as [number, number]);
          } else {
            (coords as unknown[]).forEach(extend);
          }
        };
        geojson.features.forEach((feature: { geometry: { coordinates: unknown } }) =>
          extend(feature.geometry.coordinates),
        );
        const instance = new maplibregl.Map({
          container,
          style: {
            version: 8,
            sources: {},
            layers: [{ id: 'background', type: 'background', paint: {} }],
          },
          bounds,
          fitBoundsOptions: { padding: 16 },
          attributionControl: false,
          dragRotate: false,
          pitchWithRotate: false,
          scrollZoom: false,
          keyboard: false,
        });
        map = instance;
        instance.touchZoomRotate.disableRotation();
        instance.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
        instance.addControl(
          new maplibregl.AttributionControl({
            compact: true,
            customAttribution: '© EuroGeographics for the administrative boundaries',
          }),
        );
        instance.on('load', () => {
          instance.addSource('outline', { type: 'geojson', data: geojson });
          instance.addLayer({ id: 'areas', type: 'fill', source: 'outline', paint: {} });
          instance.addLayer({
            id: 'borders',
            type: 'line',
            source: 'outline',
            paint: { 'line-width': 0.8 },
          });
          instance.addLayer({
            id: 'selected',
            type: 'line',
            source: 'outline',
            paint: { 'line-width': 3 },
            filter: ['==', ['get', 'id'], ''],
          });
          ready = true;
          paint();
        });
        instance.on('mousemove', 'areas', (event) => {
          const id = event.features?.[0]?.properties?.id as string | undefined;
          if (!id) return;
          instance.getCanvas().style.cursor = onselect ? 'pointer' : '';
          hover = {
            name: featureNames[id] ?? id,
            value: format(values[id] ?? null),
            x: event.point.x,
            y: event.point.y,
          };
        });
        instance.on('mouseleave', 'areas', () => {
          instance.getCanvas().style.cursor = '';
          hover = null;
        });
        instance.on('click', 'areas', (event) => {
          const id = event.features?.[0]?.properties?.id as string | undefined;
          if (id && onselect) onselect(id);
        });
        const canvas = instance.getCanvas();
        canvas.setAttribute('tabindex', '-1');
        canvas.setAttribute('aria-hidden', 'true');
        observer = new MutationObserver(() => paint());
        observer.observe(document.documentElement, {
          attributes: true,
          attributeFilter: ['data-theme', 'class'],
        });
      } catch {
        failed = true;
      }
    })();
    return () => {
      disposed = true;
      observer?.disconnect();
      map?.remove();
    };
  });
</script>

<div class="map-frame" style={`height: ${height}px`}>
  <p class="visually-hidden">{label}</p>
  <div class="map" bind:this={container}></div>
  {#if hover}
    <div class="tip" style={`left: ${hover.x + 14}px; top: ${hover.y + 14}px`} aria-hidden="true">
      <strong>{hover.name}</strong>
      <span class="num">{hover.value}</span>
    </div>
  {/if}
  {#if failed}
    <p class="failed">{label}</p>
  {/if}
</div>

<style>
  .map-frame {
    position: relative;
    width: 100%;
    border-radius: var(--radius-bezel);
    overflow: hidden;
    border: 1px solid var(--line);
    background: var(--surface);
  }

  .map {
    position: absolute;
    inset: 0;
  }

  .tip {
    position: absolute;
    pointer-events: none;
    display: flex;
    flex-direction: column;
    padding: 0.4rem 0.6rem;
    border-radius: var(--radius-small);
    background: var(--bg);
    border: 1px solid var(--line);
    color: var(--ink);
    font-size: var(--step--1);
    max-width: 16rem;
    z-index: 2;
  }

  .tip .num {
    color: var(--amber-ink);
    font-size: var(--step-1);
  }

  .failed {
    padding: 1rem;
  }

  .map-frame :global(.maplibregl-ctrl-group) {
    background: var(--surface-2);
    border: 1px solid var(--line);
  }

  .map-frame :global(.maplibregl-ctrl-group button) {
    width: 36px;
    height: 36px;
  }

  .map-frame :global(.maplibregl-ctrl-group button .maplibregl-ctrl-icon) {
    filter: var(--map-icon-filter, none);
  }

  :global([data-theme='dark']) .map-frame :global(.maplibregl-ctrl-icon) {
    filter: invert(1);
  }

  .map-frame :global(.maplibregl-ctrl-attrib) {
    background: var(--surface);
    color: var(--ink-muted);
  }
</style>
