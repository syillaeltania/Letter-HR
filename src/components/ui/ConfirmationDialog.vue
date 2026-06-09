<script setup lang="ts">
defineProps<{
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
}>();
defineEmits<{ cancel: []; confirm: [] }>();
</script>

<template>
  <div v-if="open" class="fixed inset-0 z-50 grid place-items-center bg-ink-900/50 px-4">
    <div class="w-full max-w-md rounded-lg bg-white p-5 shadow-soft">
      <h2 class="text-lg font-semibold text-ink-900">{{ title }}</h2>
      <p class="mt-2 text-sm text-ink-500">{{ message }}</p>
      <div class="mt-5 flex justify-end gap-3">
        <button class="btn-secondary" type="button" @click="$emit('cancel')">Cancel</button>
        <button class="btn-primary" type="button" @click="$emit('confirm')">{{ confirmLabel ?? 'Confirm' }}</button>
      </div>
    </div>
  </div>
</template>
