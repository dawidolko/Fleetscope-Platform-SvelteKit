<!--
  The English address of the sources page; the page itself is shared by both
  languages and lives in $lib/pages/SourcesPage.svelte.
-->
<script lang="ts">
  import Page from '$lib/pages/SourcesPage.svelte';

  let { data } = $props();
</script>

<Page {data} />
