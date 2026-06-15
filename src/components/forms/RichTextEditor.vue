<script setup lang="ts">
import { computed } from 'vue';
import { globalNumberingPlaceholders } from '@/utils/globalNumbering';
import { JoditEditor } from 'jodit-vue';
import 'jodit/es2021/jodit.min.css';

const props = defineProps<{ modelValue: string; placeholders?: string[] }>();
const emit = defineEmits<{ 'update:modelValue': [value: string] }>();

const placeholders = computed(() => [
  ...new Set([...globalNumberingPlaceholders, ...(props.placeholders ?? ['employee_name', 'position', 'division', 'date'])]),
]);

function appendPlaceholder(name: string) {
  emit('update:modelValue', `${props.modelValue}${props.modelValue ? ' ' : ''}{{${name}}}`);
}

const editorConfig = {
  height: 400,
  toolbarSticky: false,
  askBeforePasteHTML: false,
  askBeforePasteFromWord: false,
};
</script>

<template>
  <div class="rounded-lg border border-ink-100 bg-white">
    <div class="flex flex-wrap gap-2 border-b border-ink-100 px-3 py-2">
      <button
        v-for="placeholder in placeholders"
        :key="placeholder"
        class="btn-secondary h-8 px-3 text-xs"
        type="button"
        @click="appendPlaceholder(placeholder)"
        v-text="`{{${placeholder}}}`"
      />
    </div>
    <div class="prose max-w-none">
      <JoditEditor
        :modelValue="modelValue"
        :config="editorConfig"
        @update:modelValue="emit('update:modelValue', $event)"
      />
    </div>
  </div>
</template>

<style scoped>
:deep(.jodit-wysiwyg table) {
  border-collapse: collapse;
}

:deep(.jodit-wysiwyg table[border]),
:deep(.jodit-wysiwyg table[style*='border']),
:deep(.jodit-wysiwyg td[style*='border']),
:deep(.jodit-wysiwyg th[style*='border']) {
  border-width: 1px !important;
}
</style>
