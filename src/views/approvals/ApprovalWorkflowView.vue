<script setup lang="ts">
import { onMounted, ref } from 'vue';
import DataTable from '@/components/ui/DataTable.vue';
import StatusBadge from '@/components/ui/StatusBadge.vue';
import LetterPreview from '@/components/letters/LetterPreview.vue';
import { useApprovalStore } from '@/stores/approval.store';
import { letterService } from '@/services/letter.service';
import type { Letter } from '@/types';

const approvals = useApprovalStore();
const selected = ref<Letter | null>(null);
const previewContent = ref('');
const previewPdfUrl = ref('');
const notes = ref('');
const error = ref('');

onMounted(approvals.fetchPending);

async function act(type: 'approve' | 'reject' | 'revision') {
  if (!selected.value) return;
  error.value = '';
  try {
    await approvals[type](selected.value.id, notes.value);
    selected.value = null;
    previewContent.value = '';
    if (previewPdfUrl.value) URL.revokeObjectURL(previewPdfUrl.value);
    previewPdfUrl.value = '';
    notes.value = '';
    await approvals.fetchPending();
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Unable to submit approval action';
  }
}

async function review(letter: Letter) {
  selected.value = letter;
  previewContent.value = '';
  if (previewPdfUrl.value) URL.revokeObjectURL(previewPdfUrl.value);
  const preview = await letterService.previewPdf(letter.id);
  previewPdfUrl.value = URL.createObjectURL(preview.data);
}
</script>

<template>
  <div class="grid gap-5 xl:grid-cols-[1fr_420px]">
    <DataTable
      :columns="[
        { key: 'letterNumber', label: 'Number' },
        { key: 'template', label: 'Template' },
        { key: 'status', label: 'Status' },
      ]"
      :rows="approvals.pending"
    >
      <template #cell-letterNumber="{ value }">{{ value ?? 'Pending number' }}</template>
      <template #cell-template="{ row }">{{ row.template?.templateName ?? '-' }}</template>
      <template #cell-status="{ value }"><StatusBadge :status="String(value)" /></template>
      <template #actions="{ row }"><button class="btn-secondary h-8 px-3" type="button" @click="review(row as Letter)">Review</button></template>
    </DataTable>
    <aside class="space-y-4">
      <LetterPreview :content="previewContent" :letter-number="selected?.letterNumber" :pdf-url="previewPdfUrl" />
      <textarea v-model="notes" class="field min-h-24 py-3" placeholder="Approval notes" />
      <p v-if="error" class="rounded-md bg-rose-50 px-3 py-2 text-sm text-rose-700">{{ error }}</p>
      <div class="grid grid-cols-3 gap-2">
        <button class="btn-primary" :disabled="!selected" type="button" @click="act('approve')">Approve</button>
        <button class="btn-secondary" :disabled="!selected" type="button" @click="act('revision')">Revision</button>
        <button class="btn-secondary" :disabled="!selected" type="button" @click="act('reject')">Reject</button>
      </div>
    </aside>
  </div>
</template>
