<!--
  The English address of the home page; the page itself is shared by both
  languages and lives in $lib/pages/HomePage.svelte.
-->
<script lang="ts">
  import Page from '$lib/pages/HomePage.svelte';

  let { data } = $props();
</script>

<Page {data} />
