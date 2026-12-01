<!--
  The English address of the mycar page; the page itself is shared by both
  languages and lives in $lib/pages/MyCarPage.svelte.
-->
<script lang="ts">
  import Page from '$lib/pages/MyCarPage.svelte';

  let { data } = $props();
</script>

<Page {data} />
