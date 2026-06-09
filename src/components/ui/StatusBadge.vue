<script setup lang="ts">
import { computed } from 'vue';
import { humanizeStatus } from '@/utils/format';

const props = defineProps<{ status: string }>();

const classes = computed(() => {
  const status = props.status;
  if (['ACTIVE', 'APPROVED', 'PUBLISHED'].includes(status)) return 'bg-emerald-50 text-emerald-700 ring-emerald-100';
  if (['REVIEW', 'PENDING'].includes(status)) return 'bg-amber-50 text-amber-700 ring-amber-100';
  if (['DRAFT', 'REVISION'].includes(status)) return 'bg-sky-50 text-sky-700 ring-sky-100';
  if (['REJECTED', 'CANCELLED', 'INACTIVE'].includes(status)) return 'bg-rose-50 text-rose-700 ring-rose-100';
  return 'bg-ink-50 text-ink-700 ring-ink-100';
});
</script>

<template>
  <span class="inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1" :class="classes">
    {{ humanizeStatus(status) }}
  </span>
</template>
