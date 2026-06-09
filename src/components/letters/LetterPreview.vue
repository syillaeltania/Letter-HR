<script setup lang="ts">
defineProps<{
  content?: string;
  letterNumber?: string | null;
  pdfUrl?: string;
  loading?: boolean;
  error?: string;
  blankWhenEmpty?: boolean;
}>();
</script>

<template>
  <article class="surface min-h-[520px] rounded-lg p-4">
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
      {{ content || (blankWhenEmpty ? '' : 'Select a template and complete variables to preview the letter.') }}
    </div>
  </article>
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
</style>
