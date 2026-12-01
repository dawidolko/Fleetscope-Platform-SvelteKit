<!--
  The notice shown where a view needs single-vehicle records from the CEPiK
  API and the last scheduled attempt found the API not responding. It names
  the date of that attempt and what will appear once the job gets data.
-->
<script lang="ts">
  import type { ApiStatus } from '$lib/types';
  import { useI18n } from '$lib/context';
  import { formatDate } from '$lib/format';
  import StatusLamp from './StatusLamp.svelte';

  let { status, what }: { status: ApiStatus; what: string } = $props();
  const i18n = $derived(useI18n());
</script>

<StatusLamp>
  <p><strong>{i18n.t('api.title')}</strong></p>
  <p>
    {status.lastAttempt
      ? i18n.t('api.lastAttempt', { date: formatDate(i18n.locale, status.lastAttempt) })
      : i18n.t('api.never')}
  </p>
  <p>{what}</p>
</StatusLamp>
