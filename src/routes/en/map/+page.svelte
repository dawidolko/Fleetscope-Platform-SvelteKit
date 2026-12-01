<!--
  The English address of the map page; the page itself is shared by both
  languages and lives in $lib/pages/MapPage.svelte.
-->
<script lang="ts">
  import Page from '$lib/pages/MapPage.svelte';

  let { data } = $props();
</script>

<Page {data} />
