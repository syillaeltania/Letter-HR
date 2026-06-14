<script setup lang="ts">
const props = defineProps<{
  content?: string;
  letterNumber?: string | null;
  pdfUrl?: string;
  loading?: boolean;
  error?: string;
  blankWhenEmpty?: boolean;
  show?: boolean;
}>();
const emit = defineEmits<{ 'update:show': [value: boolean] }>();
</script>

<template>
  <article v-if="props.show === undefined" class="surface min-h-[520px] rounded-lg p-4">
    <header class="border-b border-ink-100 pb-3">
      <p class="text-xs font-semibold uppercase text-ink-500">Letter Preview</p>
      <p class="mt-1 text-sm text-ink-700">{{ letterNumber ?? 'Number generated after approval' }}</p>
    </header>
    <div v-if="loading" class="mt-4 flex h-[720px] items-center justify-center rounded-md border border-ink-100 bg-white text-sm text-ink-500">
      Rendering template preview...
    </div>
    <div v-else-if="error" class="mt-4 rounded-md border border-rose-100 bg-rose-50 px-3 py-2 text-sm text-rose-700">
      {{ error }}
    </div>
    <iframe
      v-else-if="pdfUrl"
      class="mt-4 h-[760px] w-full rounded-md border border-ink-100 bg-white"
      :src="pdfUrl"
      title="Letter PDF Preview"
    />
    <div v-else class="letter-preview-fallback prose prose-sm mt-5 max-w-none whitespace-pre-wrap text-ink-900">
      <div v-html="content || (blankWhenEmpty ? '' : 'Select a template and complete variables to preview the letter.')"></div>
    </div>
  </article>
  <Teleport to="body">
    <div v-if="show" class="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/50 p-4 backdrop-blur-sm">
      <article class="flex w-full max-w-5xl flex-col overflow-hidden rounded-lg bg-white shadow-xl max-h-[95vh]">
        <header class="flex items-center justify-between border-b border-ink-100 p-4">
          <div>
            <p class="text-xs font-semibold uppercase text-ink-500">Letter Preview</p>
            <p class="mt-1 text-sm text-ink-700">{{ letterNumber ?? 'Number generated after approval' }}</p>
          </div>
          <button @click="emit('update:show', false)" class="text-ink-500 hover:text-ink-700">
            <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </header>
        <div class="flex-1 overflow-y-auto p-4">
          <div v-if="loading" class="flex h-[720px] items-center justify-center rounded-md border border-ink-100 bg-ink-50 text-sm text-ink-500">
            Rendering template preview...
          </div>
          <div v-else-if="error" class="rounded-md border border-rose-100 bg-rose-50 px-3 py-2 text-sm text-rose-700">
            {{ error }}
          </div>
          <iframe
            v-else-if="pdfUrl"
            class="h-[760px] w-full rounded-md border border-ink-100 bg-white"
            :src="pdfUrl"
            title="Letter PDF Preview"
          />
          <div v-else class="letter-preview-fallback prose prose-sm max-w-none whitespace-pre-wrap text-ink-900">
            <div v-html="content || (blankWhenEmpty ? '' : 'Select a template and complete variables to preview the letter.')"></div>
          </div>
        </div>
      </article>
    </div>
  </Teleport>
</template>

<style scoped>
.letter-preview-fallback {
  break-inside: avoid;
  orphans: 2;
  page-break-inside: avoid;
  widows: 2;
}

.letter-preview-fallback :deep(h1),
.letter-preview-fallback :deep(h2),
.letter-preview-fallback :deep(h3),
.letter-preview-fallback :deep(strong) {
  break-after: avoid;
  page-break-after: avoid;
}

.letter-preview-fallback :deep(table) {
  border-collapse: collapse;
}

.letter-preview-fallback :deep(table[border]),
.letter-preview-fallback :deep(table[style*='border']),
.letter-preview-fallback :deep(td[style*='border']),
.letter-preview-fallback :deep(th[style*='border']) {
  border-width: 1px !important;
}
</style>
