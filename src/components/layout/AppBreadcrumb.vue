<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';

const route = useRoute();
const title = computed(() => String(route.meta.title ?? 'Dashboard'));
</script>

<template>
  <div class="mb-5">
    <p class="text-xs font-medium uppercase tracking-wide text-ink-500">Workspace</p>
    <h1 class="mt-1 text-2xl font-semibold text-ink-900">{{ title }}</h1>
  </div>
</template>
