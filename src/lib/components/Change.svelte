<!--
  A change against an earlier period, as a signed percentage with a small
  arrow. A fall is drawn in the redline colour, and the sign and the words
  around it carry the meaning for readers who do not see colour.
-->
<script lang="ts">
  import { useI18n } from '$lib/context';
  import { formatChange } from '$lib/format';

  let { value }: { value: number | null } = $props();
  const i18n = $derived(useI18n());
</script>

{#if value !== null}
  <span class={value < 0 ? 'down' : 'up'}>
    <svg viewBox="0 0 12 12" width="11" height="11" aria-hidden="true" focusable="false">
      {#if value < 0}
        <path d="M6 11L1 4h10z" fill="currentColor" />
      {:else}
        <path d="M6 1l5 7H1z" fill="currentColor" />
      {/if}
    </svg>
    <span class="num">{formatChange(i18n.locale, value)}</span>
  </span>
{:else}
  <span>–</span>
{/if}
