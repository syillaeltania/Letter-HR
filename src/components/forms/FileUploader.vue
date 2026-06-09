<script setup lang="ts">
import { ref } from 'vue';
import { CloudArrowUpIcon } from '@heroicons/vue/24/outline';

const emit = defineEmits<{ select: [file: File] }>();
const fileName = ref('');

function onChange(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  fileName.value = file.name;
  emit('select', file);
}
</script>

<template>
  <label class="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-dashed border-ink-100 bg-white px-4 py-5 hover:bg-ink-50">
    <span class="flex items-center gap-3">
      <CloudArrowUpIcon class="h-6 w-6 text-brand-600" />
      <span>
        <span class="block text-sm font-semibold text-ink-900">{{ fileName || 'Upload DOCX template' }}</span>
        <span class="block text-xs text-ink-500">DOCX files for production templates</span>
      </span>
    </span>
    <input class="hidden" type="file" accept=".docx" @change="onChange" />
  </label>
</template>
