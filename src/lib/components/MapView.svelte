<!--
  Choropleth map from a local GeoJSON outline file, with no base map and no
  tile server. A light SVG preview paints at once; MapLibre GL (zoom and pan)
  loads on the first pointer, touch or focus on the map, so the page stays
  fast. A lazy map fetches its outlines only when it comes near the screen.
  Each area is coloured by its class; a click selects it. The map is a
  pointer convenience: every page that shows one also has a table with the same figures and a keyboard way to select an area, so
  the canvas itself is hidden from assistive technology.
-->
<script lang="ts">
  import { onMount } from 'svelte';
  import { useI18n } from '$lib/context';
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
    attribution = '© EuroGeographics for the administrative boundaries',
    lazy = false,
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
    attribution?: string;
    lazy?: boolean;
  } = $props();

  const i18n = $derived(useI18n());
  let frame: HTMLDivElement | undefined = $state();
  let fullscreen = $state(false);
  let canFullscreen = $state(false);
  let fitted: unknown;
  let resolveMap: (map: MapLibreMap) => void = () => {};
  const whenMap = new Promise<MapLibreMap>((resolve) => (resolveMap = resolve));
  let container: HTMLDivElement | undefined = $state();
  let map: MapLibreMap | undefined = $state();
  let ready = $state(false);
  let failed = $state(false);
  let hover: { name: string; value: string; x: number; y: number } | null = $state(null);
  let featureNames: Record<string, string> = {};
  let preview: { id: string; d: string }[] = $state([]);
  let viewBox = $state('0 0 100 100');
  let started = false;
  let geo:
    | {
        features: {
          properties: { id: string; name: string };
          geometry: { coordinates: unknown };
        }[];
      }
    | undefined;

  function buildPreview(features: NonNullable<typeof geo>['features']) {
    const rings: { id: string; coords: number[][][] }[] = features.map((feature) => {
      const flat: number[][][] = [];
      const walk = (c: unknown): void => {
        const arr = c as unknown[];
        if (typeof (arr[0] as number[])[0] === 'number') flat.push(arr as number[][]);
        else arr.forEach(walk);
      };
      walk(feature.geometry.coordinates);
      return { id: feature.properties.id, coords: flat };
    });
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    const all = rings.flatMap((r) => r.coords.flat());
    const midLat = all.reduce((sum, p) => sum + p[1], 0) / all.length;
    const k = Math.cos((midLat * Math.PI) / 180);
    for (const [lon, lat] of all) {
      minX = Math.min(minX, lon * k);
      maxX = Math.max(maxX, lon * k);
      minY = Math.min(minY, -lat);
      maxY = Math.max(maxY, -lat);
    }
    const pad = 0.02 * Math.max(maxX - minX, maxY - minY);
    viewBox = `${(minX - pad).toFixed(3)} ${(minY - pad).toFixed(3)} ${(maxX - minX + 2 * pad).toFixed(3)} ${(maxY - minY + 2 * pad).toFixed(3)}`;
    preview = rings.map((r) => ({
      id: r.id,
      d: r.coords
        .map(
          (ring) =>
            'M' +
            ring.map(([lon, lat]) => `${(lon * k).toFixed(3)} ${(-lat).toFixed(3)}`).join('L') +
            'Z',
        )
        .join(''),
    }));
  }

  function showTip(id: string, event: MouseEvent) {
    const box = (event.currentTarget as Element).closest('.map-frame')!.getBoundingClientRect();
    const x = Math.min(event.clientX - box.left + 14, box.width - 180);
    hover = {
      name: featureNames[id] ?? id,
      value: format(values[id] ?? null),
      x: Math.max(4, x),
      y: Math.min(event.clientY - box.top + 14, box.height - 60),
    };
  }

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

  let observer: MutationObserver | undefined;
  let disposed = false;

  async function loadPreview() {
    try {
      geo = await fetch(outline).then((response) => response.json());
      if (disposed || !geo) return;
      for (const feature of geo.features) {
        featureNames[feature.properties.id] =
          names[feature.properties.id] ?? feature.properties.name;
      }
      buildPreview(geo.features);
    } catch {
      failed = true;
    }
  }

  function start() {
    if (started) return;
    started = true;
    (async () => {
      try {
        const [maplibregl, geojson, worker] = await Promise.all([
          import('maplibre-gl'),
          geo ? Promise.resolve(geo) : fetch(outline).then((response) => response.json()),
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
        fitted = bounds;
        instance.addControl(
          new maplibregl.AttributionControl({
            compact: true,
            customAttribution: attribution,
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
          resolveMap(instance);
        });
        instance.on('mousemove', 'areas', (event) => {
          const id = event.features?.[0]?.properties?.id as string | undefined;
          if (!id) return;
          instance.getCanvas().style.cursor = onselect ? 'pointer' : '';
          hover = {
            name: featureNames[id] ?? id,
            value: format(values[id] ?? null),
            x: Math.max(4, Math.min(event.point.x + 14, container!.clientWidth - 180)),
            y: Math.min(event.point.y + 14, container!.clientHeight - 60),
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
  }

  async function zoom(direction: 1 | -1) {
    start();
    const instance = await whenMap;
    if (direction > 0) instance.zoomIn();
    else instance.zoomOut();
  }

  async function reset() {
    start();
    const instance = await whenMap;
    instance.fitBounds(fitted as never, { padding: 16 });
  }

  async function toggleFullscreen() {
    if (!frame) return;
    if (document.fullscreenElement) await document.exitFullscreen();
    else await frame.requestFullscreen();
  }

  function onFullscreenChange() {
    fullscreen = document.fullscreenElement === frame;
    map?.resize();
  }

  onMount(() => {
    canFullscreen = document.fullscreenEnabled;
    document.addEventListener('fullscreenchange', onFullscreenChange);
    let near: IntersectionObserver | undefined;
    if (lazy && frame) {
      near = new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return;
          near?.disconnect();
          loadPreview();
        },
        { rootMargin: '600px 0px' },
      );
      near.observe(frame);
    } else {
      loadPreview();
    }
    return () => {
      near?.disconnect();
      document.removeEventListener('fullscreenchange', onFullscreenChange);
      disposed = true;
      observer?.disconnect();
      map?.remove();
    };
  });
</script>

<div
  class="map-frame"
  bind:this={frame}
  style={`height: ${height}px`}
  role="presentation"
  onpointerenter={start}
  ontouchstart={start}
  onfocusin={start}
>
  <p class="visually-hidden">{label}</p>
  <div class="map" bind:this={container}></div>
  <div class="controls" role="group" aria-label={i18n.t('map.controls')}>
    <button
      type="button"
      onclick={() => zoom(1)}
      title={i18n.t('map.zoomIn')}
      aria-label={i18n.t('map.zoomIn')}
    >
      <svg viewBox="0 0 20 20" width="22" height="22" aria-hidden="true" focusable="false">
        <path d="M10 3v14M3 10h14" stroke="currentColor" stroke-width="2.5" fill="none" />
      </svg>
    </button>
    <button
      type="button"
      onclick={() => zoom(-1)}
      title={i18n.t('map.zoomOut')}
      aria-label={i18n.t('map.zoomOut')}
    >
      <svg viewBox="0 0 20 20" width="22" height="22" aria-hidden="true" focusable="false">
        <path d="M3 10h14" stroke="currentColor" stroke-width="2.5" fill="none" />
      </svg>
    </button>
    <button
      type="button"
      onclick={reset}
      title={i18n.t('map.reset')}
      aria-label={i18n.t('map.reset')}
    >
      <svg viewBox="0 0 20 20" width="22" height="22" aria-hidden="true" focusable="false">
        <circle cx="10" cy="10" r="6.5" stroke="currentColor" stroke-width="2.2" fill="none" />
        <circle cx="10" cy="10" r="2" fill="currentColor" />
      </svg>
    </button>
    {#if canFullscreen}
      <button
        type="button"
        onclick={toggleFullscreen}
        aria-pressed={fullscreen}
        title={i18n.t('map.fullscreen')}
        aria-label={i18n.t('map.fullscreen')}
      >
        <svg viewBox="0 0 20 20" width="22" height="22" aria-hidden="true" focusable="false">
          <path
            d="M3 7V3h4M17 7V3h-4M3 13v4h4M17 13v4h-4"
            stroke="currentColor"
            stroke-width="2.5"
            fill="none"
          />
        </svg>
      </button>
    {/if}
  </div>
  {#if !ready && preview.length}
    <svg class="preview" {viewBox} preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      {#each preview as area (area.id)}
        <path
          d={area.d}
          class:selected={selected === area.id}
          style={`fill: var(--ramp-${classes.step(values[area.id] ?? null) || 'none'})`}
          role="presentation"
          onclick={() => onselect?.(area.id)}
          onmousemove={(event) => showTip(area.id, event)}
          onmouseleave={() => (hover = null)}
        />
      {/each}
    </svg>
  {/if}
  {#if hover}
    <div class="tip" style={`left: ${hover.x}px; top: ${hover.y}px`} aria-hidden="true">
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

  .controls {
    position: absolute;
    top: 0.75rem;
    right: 0.75rem;
    z-index: 3;
    display: flex;
    flex-direction: column;
    border: 2px solid var(--ink);
    border-radius: var(--radius-small);
    overflow: hidden;
    background: var(--bg);
    box-shadow: 0 2px 8px rgb(0 0 0 / 0.35);
  }

  .controls button {
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    border: 0;
    border-bottom: 1px solid var(--line);
    background: var(--bg);
    color: var(--ink);
    cursor: pointer;
    transition:
      background-color 0.15s,
      color 0.15s;
  }

  .controls button:last-child {
    border-bottom: 0;
  }

  .controls button:hover {
    background: var(--accent);
    color: var(--on-accent);
  }

  .controls button:focus-visible {
    outline: 3px solid var(--accent-ink);
    outline-offset: -3px;
  }

  .controls button[aria-pressed='true'] {
    background: var(--accent);
    color: var(--on-accent);
  }

  .map-frame:fullscreen {
    height: 100% !important;
    border-radius: 0;
  }

  .preview {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    background: var(--surface);
  }

  .preview path {
    stroke: var(--map-line);
    stroke-width: 0.8px;
    vector-effect: non-scaling-stroke;
    cursor: pointer;
  }

  .preview path.selected {
    stroke: var(--ink);
    stroke-width: 3px;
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
    color: var(--accent-ink);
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
