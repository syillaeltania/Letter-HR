<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import DataTable from '@/components/ui/DataTable.vue';
import StatusBadge from '@/components/ui/StatusBadge.vue';
import LetterPreview from '@/components/letters/LetterPreview.vue';
import { useLetterStore } from '@/stores/letter.store';
import { useUserStore } from '@/stores/user.store';
import { approvalService } from '@/services/approval.service';
import { getApiError } from '@/services/api';
import type { Letter } from '@/types';
import { formatDate } from '@/utils/format';

const letters = useLetterStore();
const users = useUserStore();
const selected = ref<Letter | null>(null);
const submitting = ref<Letter | null>(null);
const approverId = ref('');
const previewContent = ref('');
const previewPdfUrl = ref('');
const actionError = ref('');
onMounted(async () => {
  await Promise.allSettled([letters.fetchLetters(), users.fetchApprovers()]);
});

async function preview(letter: Letter) {
  actionError.value = '';
  selected.value = letter;
  previewContent.value = '';
  if (previewPdfUrl.value) URL.revokeObjectURL(previewPdfUrl.value);
  const response = await letters.previewPdf(letter.id);
  previewPdfUrl.value = URL.createObjectURL(response.data);
}

async function runAction(action: () => Promise<void>) {
  actionError.value = '';
  try {
    await action();
  } catch (error) {
    actionError.value = getApiError(error);
  }
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

async function generateAndDownload(letter: Letter, type: 'docx' | 'pdf') {
  await runAction(async () => {
    const response =
      type === 'docx'
        ? await letters.generateAndDownloadDocx(letter.id)
        : await letters.generateAndDownloadPdf(letter.id);
    const safeNumber = letter.letterNumber?.replaceAll('/', '-') ?? letter.id;
    downloadBlob(response.data, `${safeNumber}.${type}`);
  });
}

async function submitReview() {
  if (!submitting.value || !approverId.value) return;
  await runAction(async () => {
    await approvalService.submit(submitting.value!.id, approverId.value);
    submitting.value = null;
    approverId.value = '';
    await letters.fetchLetters();
  });
}
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
      <p class="text-sm text-ink-500">Create drafts, monitor status, and generate final documents.</p>
      <RouterLink class="btn-primary" to="/letters/create">Create letter</RouterLink>
    </div>
    <DataTable
      :columns="[
        { key: 'letterNumber', label: 'Number' },
        { key: 'category', label: 'Category' },
        { key: 'template', label: 'Template' },
        { key: 'status', label: 'Status' },
        { key: 'createdAt', label: 'Created' },
      ]"
      :rows="letters.items"
      :loading="letters.loading"
    >
      <template #cell-letterNumber="{ value }">{{ value ?? 'Draft' }}</template>
      <template #cell-category="{ row }">{{ row.category?.categoryCode ?? '-' }}</template>
      <template #cell-template="{ row }">{{ row.template?.templateName ?? '-' }}</template>
      <template #cell-status="{ value }"><StatusBadge :status="String(value)" /></template>
      <template #cell-createdAt="{ value }">{{ formatDate(String(value)) }}</template>
      <template #actions="{ row }">
        <div class="flex justify-end gap-2">
          <button class="btn-secondary h-8 px-3" type="button" @click="preview(row as Letter)">Preview</button>
          <button v-if="row.status === 'DRAFT' || row.status === 'REVISION'" class="btn-secondary h-8 px-3" type="button" @click="submitting = row as Letter">Submit</button>
          <button v-if="row.status === 'APPROVED'" class="btn-secondary h-8 px-3" type="button" @click="generateAndDownload(row as Letter, 'docx')">DOCX</button>
          <button v-if="row.status === 'APPROVED'" class="btn-secondary h-8 px-3" type="button" @click="generateAndDownload(row as Letter, 'pdf')">PDF</button>
          <button v-if="row.status === 'APPROVED'" class="btn-secondary h-8 px-3" type="button" @click="runAction(() => letters.publish(String(row.id)))">Publish</button>
        </div>
      </template>
    </DataTable>
    <p v-if="actionError" class="rounded-md bg-rose-50 px-3 py-2 text-sm text-rose-700">{{ actionError }}</p>
    <section v-if="submitting" class="surface rounded-lg p-5">
      <h2 class="text-base font-semibold text-ink-900">Submit for Review</h2>
      <p class="mt-1 text-sm text-ink-500">{{ submitting.letterNumber ?? 'Draft letter' }}</p>
      <div class="mt-4 grid gap-3 sm:grid-cols-[1fr_auto_auto]">
        <select v-model="approverId" class="field" required>
          <option value="">Select approver</option>
          <option v-for="approver in users.approvers" :key="approver.id" :value="approver.id">{{ approver.name }}</option>
        </select>
        <button class="btn-primary" :disabled="!approverId" type="button" @click="submitReview">Submit</button>
        <button class="btn-secondary" type="button" @click="submitting = null">Cancel</button>
      </div>
    </section>
    <LetterPreview
      v-if="selected"
      :content="previewContent"
      :letter-number="selected.letterNumber"
      :pdf-url="previewPdfUrl"
    />
  </div>
</template>
