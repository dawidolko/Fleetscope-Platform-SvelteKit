<!--
  The English address of the electric page; the page itself is shared by both
  languages and lives in $lib/pages/ElectricPage.svelte.
-->
<script lang="ts">
  import Page from '$lib/pages/ElectricPage.svelte';

  let { data } = $props();
</script>

<Page {data} />
