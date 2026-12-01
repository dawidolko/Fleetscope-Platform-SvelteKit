<!--
  Copies the address of the current view, filters included, so it can be
  shared or embedded. The result is announced in a live region.
-->
<script lang="ts">
  import { useI18n } from '$lib/context';

  const i18n = $derived(useI18n());
  let message = $state('');

  async function copy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      message = i18n.t('share.copied');
    } catch {
      message = i18n.t('share.failed');
    }
  }
</script>

<div class="share">
  <button type="button" class="button" onclick={copy}>
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
      <path
        d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
      />
    </svg>
    {i18n.t('share.copy')}
  </button>
  <span class="message" role="status">{message}</span>
</div>

<style>
  .share {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.75rem;
  }

  .message {
    font-size: var(--step--1);
    color: var(--ink-muted);
  }
</style>
