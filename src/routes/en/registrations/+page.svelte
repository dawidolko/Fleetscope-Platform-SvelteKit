<!--
  The English address of the registrations page; the page itself is shared by both
  languages and lives in $lib/pages/RegistrationsPage.svelte.
-->
<script lang="ts">
  import Page from '$lib/pages/RegistrationsPage.svelte';

  let { data } = $props();
</script>

<Page {data} />
