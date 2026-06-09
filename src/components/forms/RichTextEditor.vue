<script setup lang="ts">
import { computed } from 'vue';
import { globalNumberingPlaceholders } from '@/utils/globalNumbering';

const props = defineProps<{ modelValue: string; placeholders?: string[] }>();
const emit = defineEmits<{ 'update:modelValue': [value: string] }>();

const placeholders = computed(() => [
  ...new Set([...globalNumberingPlaceholders, ...(props.placeholders ?? ['employee_name', 'position', 'division', 'date'])]),
]);

function appendPlaceholder(name: string) {
  emit('update:modelValue', `${props.modelValue}${props.modelValue ? ' ' : ''}{{${name}}}`);
}
</script>

<template>
  <div class="rounded-lg border border-ink-100 bg-white">
    <div class="flex flex-wrap gap-2 border-b border-ink-100 px-3 py-2">
      <button class="btn-secondary h-8 px-3" type="button">B</button>
      <button class="btn-secondary h-8 px-3" type="button">I</button>
      <button
        v-for="placeholder in placeholders"
        :key="placeholder"
        class="btn-secondary h-8 px-3"
        type="button"
        @click="appendPlaceholder(placeholder)"
        v-text="`{{${placeholder}}}`"
      />
    </div>
    <textarea
      class="min-h-64 w-full resize-y rounded-b-lg border-0 p-4 text-sm leading-6 outline-none focus:ring-2 focus:ring-brand-100"
      :value="modelValue"
      @input="$emit('update:modelValue', ($event.target as HTMLTextAreaElement).value)"
    />
  </div>
</template>
