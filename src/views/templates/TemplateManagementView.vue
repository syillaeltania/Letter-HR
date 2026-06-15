<script setup lang="ts">
import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue';
import { useDebounceFn } from '@vueuse/core';
import DataTable from '@/components/ui/DataTable.vue';
import StatusBadge from '@/components/ui/StatusBadge.vue';
import RichTextEditor from '@/components/forms/RichTextEditor.vue';
import FileUploader from '@/components/forms/FileUploader.vue';
import LetterPreview from '@/components/letters/LetterPreview.vue';
import { useTemplateStore } from '@/stores/template.store';
import { useCategoryStore } from '@/stores/category.store';
import { letterService } from '@/services/letter.service';
import { getApiError } from '@/services/api';
import type { LetterTemplate, TemplateStatus } from '@/types';
import { globalNumberingLabels, globalNumberingPlaceholders } from '@/utils/globalNumbering';
import { normalizeTemplateTableBorders } from '@/utils/templateHtml';

const templates = useTemplateStore();
const categories = useCategoryStore();
const editing = ref<LetterTemplate | null>(null);
const previewPdfUrl = ref('');
const previewLoading = ref(false);
const previewError = ref('');
let previewRequestId = 0;
const sample: Record<string, string> = {
  company_name: 'PT. Neuronworks Indonesia',
  company_address: 'Komplek Buah Batu Regency No 9-10 Blok A2, Kujangsari Bandung',
  employee_name: 'Achmad Hendarsyah',
  employee_id_number: '3203-0127-0495-0001',
  employee_birth_place_date: 'Cianjur, 27 April 1995',
  employee_address: 'Kp. Lembur Tengah Rt. 002/014 Kel. Solokpandan Kec. Cianjur',
  letter_day: 'Senin',
  position: 'HR Officer',
  division: 'People Operations',
  date: new Date().toLocaleDateString(),
  signer_name: 'Sriyanto',
  signer_position: 'Direktur',
  signer_nik: '1800802001',
  letter_sequence: '006',
  letter_number: 'NW-006/KK.01/HCM/I/2026',
  letter_category_code: 'KK',
  letter_type_code: 'KK.01',
  letter_month_roman: 'I',
  letter_year: '2026',
  letter_date: '2026-01-26',
};
const form = reactive({
  categoryId: '',
  letterTypeId: '',
  templateName: '',
  templateContent: 'Dear {{employee_name}},\n\nThis letter confirms your position as {{position}} in {{division}}.\n\nDate: {{date}}',
  placeholders: ['employee_name', 'position', 'division', 'date'],
  status: 'DRAFT' as TemplateStatus,
});

onMounted(async () => Promise.all([templates.fetchTemplates(), categories.fetchCategories()]));
const activeCategories = computed(() => categories.items.filter((category) => category.isActive));
const selectedCategory = computed(() => categories.items.find((category) => category.id === form.categoryId));
const selectedTypes = computed(() => (selectedCategory.value?.types ?? []).filter((letterType) => letterType.isActive));
const selectedLetterType = computed(() => selectedTypes.value.find((letterType) => letterType.id === form.letterTypeId));
const editorPlaceholders = computed(() => [...new Set([...globalNumberingPlaceholders, ...form.placeholders])]);

const preview = computed(() =>
  normalizeTemplateTableBorders(form.templateContent).replace(/\{\{(\w+)}}/g, (_match, key: string) =>
    String(sample[key as keyof typeof sample] ?? ''),
  ),
);

function edit(template: LetterTemplate) {
  editing.value = template;
  clearPreviewPdf();
  previewError.value = '';
  Object.assign(form, {
    categoryId: template.categoryId,
    letterTypeId: template.letterTypeId ?? '',
    templateName: template.templateName,
    templateContent: template.templateContent,
    placeholders: template.placeholders,
    status: template.status,
  });
}

async function save() {
  await templates.saveTemplate({
    id: editing.value?.id,
    ...form,
    templateContent: normalizeTemplateTableBorders(form.templateContent),
    placeholders: [...new Set([...globalNumberingPlaceholders, ...form.placeholders])],
    letterTypeId: form.letterTypeId || undefined,
  });
  if (editing.value) {
    const updated = templates.items.find((template) => template.id === editing.value?.id);
    if (updated) editing.value = updated;
    await refreshTemplatePreview();
  } else {
    editing.value = null;
  }
}

async function onUpload(file: File) {
  if (!editing.value) return;
  await templates.uploadDocx(editing.value.id, file);
  const updated = templates.items.find((template) => template.id === editing.value?.id);
  if (updated) editing.value = updated;
  await refreshTemplatePreview();
}

function previewContent() {
  const typeCode = selectedLetterType.value?.typeCode ?? selectedCategory.value?.categoryCode ?? 'KK.01';
  const categoryCode = selectedCategory.value?.categoryCode ?? typeCode.split('.')[0] ?? 'KK';
  return {
    ...Object.fromEntries([...new Set([...globalNumberingPlaceholders, ...form.placeholders, ...Object.keys(sample)])].map((key) => [
      key,
      sample[key] ?? `{{${key}}}`,
    ])),
    letter_sequence: '006',
    letter_number: `NW-006/${typeCode}/HCM/I/2026`,
    letter_category_code: categoryCode,
    letter_type_code: typeCode,
    letter_month_roman: 'I',
    letter_year: '2026',
    letter_date: '2026-01-26',
  };
}

async function refreshTemplatePreview() {
  previewError.value = '';
  if (!editing.value || !form.categoryId) {
    clearPreviewPdf();
    return;
  }

  const requestId = ++previewRequestId;
  previewLoading.value = true;
  try {
    const response = await letterService.previewDraftPdf({
      categoryId: form.categoryId,
      letterTypeId: form.letterTypeId || undefined,
      templateId: editing.value.id,
      content: previewContent(),
      htmlContent: normalizeTemplateTableBorders(form.templateContent),
    });
    if (requestId !== previewRequestId) return;
    clearPreviewPdf();
    previewPdfUrl.value = URL.createObjectURL(response.data);
  } catch (err) {
    if (requestId !== previewRequestId) return;
    clearPreviewPdf();
    previewError.value = getApiError(err);
  } finally {
    if (requestId === previewRequestId) previewLoading.value = false;
  }
}

function clearPreviewPdf() {
  if (previewPdfUrl.value) URL.revokeObjectURL(previewPdfUrl.value);
  previewPdfUrl.value = '';
}

function placeholderToken(placeholder: string) {
  return `{{${placeholder}}}`;
}

const refreshTemplatePreviewDebounced = useDebounceFn(refreshTemplatePreview, 500);

watch(
  () => [editing.value?.id, form.categoryId, form.letterTypeId, form.placeholders.join(',')],
  () => {
    void refreshTemplatePreviewDebounced();
  },
);

watch(
  () => form.categoryId,
  () => {
    if (selectedTypes.value.some((letterType) => letterType.id === form.letterTypeId)) return;
    form.letterTypeId = '';
  },
);

onUnmounted(() => {
  previewRequestId += 1;
  clearPreviewPdf();
});
</script>

<template>
  <div class="space-y-5">
    <DataTable
      :columns="[
        { key: 'templateName', label: 'Template' },
        { key: 'categoryId', label: 'Category' },
        { key: 'letterTypeId', label: 'Letter Type' },
        { key: 'version', label: 'Version' },
        { key: 'status', label: 'Status' },
      ]"
      :rows="templates.items"
      :loading="templates.loading"
    >
      <template #cell-categoryId="{ row }">{{ (row as LetterTemplate).category?.categoryCode ?? '-' }}</template>
      <template #cell-letterTypeId="{ row }">
        {{ (row as LetterTemplate).letterType ? `${(row as LetterTemplate).letterType?.typeCode}` : '-' }}
      </template>
      <template #cell-status="{ value }"><StatusBadge :status="String(value)" /></template>
      <template #actions="{ row }"><button class="btn-secondary h-8 px-3" type="button" @click="edit(row as LetterTemplate)">Edit</button></template>
    </DataTable>
    <section class="grid gap-5 xl:grid-cols-[1fr_420px]">
      <form class="surface rounded-lg p-5" @submit.prevent="save">
        <h2 class="text-base font-semibold text-ink-900">{{ editing ? 'Edit Template' : 'Create Template' }}</h2>
        <div class="mt-4 grid gap-4 sm:grid-cols-2">
          <label><span class="text-sm font-medium">Category</span><select v-model="form.categoryId" class="field mt-1" required><option value="">Select category</option><option v-for="category in activeCategories" :key="category.id" :value="category.id">{{ category.categoryCode }} - {{ category.categoryName }}</option></select></label>
          <label><span class="text-sm font-medium">Letter Type</span><select v-model="form.letterTypeId" class="field mt-1" :disabled="!form.categoryId"><option value="">General category template</option><option v-for="letterType in selectedTypes" :key="letterType.id" :value="letterType.id">{{ letterType.typeCode }} - {{ letterType.typeName }}</option></select></label>
          <label><span class="text-sm font-medium">Template Name</span><input v-model="form.templateName" class="field mt-1" required /></label>
        </div>
        <div class="mt-4">
          <div class="mb-3 rounded-lg border border-sky-100 bg-sky-50 p-3">
            <p class="text-xs font-semibold uppercase tracking-wide text-sky-900">Global Numbering Variables</p>
            <div class="mt-2 flex flex-wrap gap-2">
              <span
                v-for="placeholder in globalNumberingPlaceholders"
                :key="placeholder"
                class="rounded-md bg-white px-2 py-1 text-xs font-medium text-sky-900 ring-1 ring-sky-100"
              >
                {{ globalNumberingLabels[placeholder] }}: {{ placeholderToken(placeholder) }}
              </span>
            </div>
          </div>
          <RichTextEditor v-model="form.templateContent" :placeholders="editorPlaceholders" />
        </div>
        <div class="mt-4"><FileUploader @select="onUpload" /></div>
        <button class="btn-primary mt-5" type="submit">Save template</button>
      </form>
      <LetterPreview
        :content="editing ? preview : 'Select Edit on an existing template to preview the original DOCX layout.'"
        :pdf-url="previewPdfUrl"
        :loading="previewLoading"
        :error="previewError"
      />
    </section>
  </div>
</template>
