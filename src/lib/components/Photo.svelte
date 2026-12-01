<!--
  A responsive photograph: AVIF and WebP with a JPEG fallback in three widths,
  explicit dimensions so the layout never shifts, and either high priority
  (the hero) or lazy loading. Decorative photographs pass an empty alt.
-->
<script lang="ts">
  let {
    name,
    alt = '',
    priority = false,
    sizes = '100vw',
  }: { name: string; alt?: string; priority?: boolean; sizes?: string } = $props();

  const set = (ext: string) =>
    [640, 1024, 1600].map((w) => `/img/${name}-${w}.${ext} ${w}w`).join(', ');
</script>

<picture>
  <source type="image/avif" srcset={set('avif')} {sizes} />
  <source type="image/webp" srcset={set('webp')} {sizes} />
  <img
    src={`/img/${name}-1024.jpg`}
    srcset={set('jpg')}
    {sizes}
    width="1600"
    height="1067"
    {alt}
    loading={priority ? 'eager' : 'lazy'}
    fetchpriority={priority ? 'high' : 'auto'}
    decoding={priority ? 'sync' : 'async'}
  />
</picture>

<style>
  picture,
  img {
    display: block;
    width: 100%;
    height: 100%;
  }

  img {
    object-fit: cover;
  }
</style>
