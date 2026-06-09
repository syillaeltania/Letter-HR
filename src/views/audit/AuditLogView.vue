<script setup lang="ts">
import { onMounted } from 'vue';
import { useAuditStore } from '@/stores/audit.store';
import { formatDate, humanizeStatus } from '@/utils/format';

const audit = useAuditStore();
onMounted(audit.fetchLogs);
</script>

<template>
  <section class="surface rounded-lg p-5">
    <h2 class="text-base font-semibold text-ink-900">Activity Timeline</h2>
    <div class="mt-5 space-y-4">
      <p v-if="audit.loading" class="text-sm text-ink-500">Loading audit logs...</p>
      <article v-for="log in audit.items" :key="log.id" class="border-l-2 border-brand-100 pl-4">
        <div class="flex flex-col justify-between gap-1 sm:flex-row">
          <p class="text-sm font-semibold text-ink-900">{{ humanizeStatus(log.action) }} {{ log.entity }}</p>
          <p class="text-xs text-ink-500">{{ formatDate(log.timestamp) }}</p>
        </div>
        <p class="mt-1 text-sm text-ink-500">{{ log.user?.name ?? 'System' }} changed entity {{ log.entityId ?? '-' }}</p>
      </article>
    </div>
  </section>
</template>
