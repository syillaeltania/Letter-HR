<script setup lang="ts">
import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue';
import { useDebounceFn } from '@vueuse/core';
import { useRouter } from 'vue-router';
import DynamicForm from '@/components/forms/DynamicForm.vue';
import RichTextEditor from '@/components/forms/RichTextEditor.vue';
import LetterPreview from '@/components/letters/LetterPreview.vue';
import { useCategoryStore } from '@/stores/category.store';
import { useTemplateStore } from '@/stores/template.store';
import { useLetterStore } from '@/stores/letter.store';
import { useUserStore } from '@/stores/user.store';
import { useAuthStore } from '@/stores/auth.store';
import { approvalService } from '@/services/approval.service';
import { getApiError } from '@/services/api';
import { globalNumberingPlaceholders } from '@/utils/globalNumbering';
import { normalizeTemplateTableBorders } from '@/utils/templateHtml';

const router = useRouter();
const categories = useCategoryStore();
const templates = useTemplateStore();
const letters = useLetterStore();
const users = useUserStore();
const auth = useAuthStore();
const selectedCategoryId = ref('');
const selectedLetterTypeId = ref('');
const selectedTemplateId = ref('');
const content = ref<Record<string, unknown>>({});
const richText = ref('');
const saving = ref(false);
const submitForReview = ref(false);
const error = ref('');
const previewPdfUrl = ref('');
const previewLoading = ref(false);
const previewError = ref('');
const numberError = ref('');
const nextSequenceSuggestion = ref('');
const showPreview = ref(false);
let previewRequestId = 0;
let numberRequestId = 0;

onMounted(async () => {
  await Promise.allSettled([categories.fetchCategories(), templates.fetchTemplates(), users.fetchApprovers()]);
});

const selectedCategory = computed(() => categories.items.find((category) => category.id === selectedCategoryId.value));
const selectedLetterType = computed(() =>
  filteredLetterTypes.value.find((letterType) => letterType.id === selectedLetterTypeId.value),
);
const activeCategories = computed(() => categories.items.filter((category) => category.isActive));
const filteredLetterTypes = computed(() => (selectedCategory.value?.types ?? []).filter((letterType) => letterType.isActive));
const filteredTemplates = computed(() =>
  templates.items
    .filter((template) => {
      if (template.categoryId !== selectedCategoryId.value) return false;
      if (!selectedLetterTypeId.value) return !template.letterTypeId;
      return !template.letterTypeId || template.letterTypeId === selectedLetterTypeId.value;
    })
    .sort((a, b) => Number(Boolean(b.letterTypeId)) - Number(Boolean(a.letterTypeId))),
);
const selectedTemplate = computed(() => templates.items.find((template) => template.id === selectedTemplateId.value));
const placeholders = computed(() => [
  ...new Set([
    ...globalNumberingPlaceholders,
    ...(selectedTemplate.value?.placeholders?.length
      ? selectedTemplate.value.placeholders
      : ['employee_name', 'position', 'division', 'date']),
  ]),
]);
const hasVariableContent = computed(() =>
  Object.values(content.value).some((value) => String(value ?? '').trim().length > 0),
);
const approvers = computed(() => users.approvers);
const canOverrideLetterNumber = computed(() => ['ADMIN_HR', 'STAFF_HR'].includes(auth.role ?? ''));
const readonlyVariableFields = computed(() => (canOverrideLetterNumber.value ? [] : ['letter_sequence']));
const letterTypeCode = computed(() => selectedLetterType.value?.typeCode ?? selectedCategory.value?.categoryCode ?? '');
const letterDate = computed(() => String(content.value.letter_date ?? '').trim());
const paddedSequence = computed(() => {
  const digits = String(content.value.letter_sequence ?? '').replace(/\D/g, '');
  return digits ? digits.padStart(3, '0') : '';
});
const letterMonthRoman = computed(() => {
  const date = toLocalDate(letterDate.value);
  return date ? romanMonths[date.getMonth()] : '';
});
const letterYear = computed(() => {
  const date = toLocalDate(letterDate.value);
  return date ? String(date.getFullYear()) : '';
});
const fullLetterNumber = computed(() => {
  if (!selectedCategoryId.value) return '';
  return `NW-${paddedSequence.value}/${letterTypeCode.value}/HCM/${letterMonthRoman.value}/${letterYear.value}`;
});
const dynamicFormHelperTexts = computed(() => ({
  ...(nextSequenceSuggestion.value
    ? { letter_sequence: `Nomor urut berikutnya yang tersedia: ${nextSequenceSuggestion.value}` }
    : {}),
}));
const form = reactive({ approverId: '' });

watch(selectedTemplate, (template) => {
  richText.value = template?.templateContent ?? '';
});

watch(selectedCategoryId, () => {
  selectedLetterTypeId.value = '';
  selectedTemplateId.value = '';
});

watch(selectedLetterTypeId, () => {
  selectedTemplateId.value = '';
});

watch([selectedCategoryId, selectedLetterTypeId], () => {
  syncNumberingVariables();
});

watch(filteredTemplates, (items) => {
  if (!selectedLetterTypeId.value || selectedTemplateId.value || !items.length) return;
  selectedTemplateId.value = items.find((template) => template.letterTypeId === selectedLetterTypeId.value)?.id ?? items[0].id;
});

watch(activeCategories, (items) => {
  if (!selectedCategoryId.value || items.some((category) => category.id === selectedCategoryId.value)) return;
  selectedCategoryId.value = '';
});

const textPreview = computed(() =>
  hasVariableContent.value
    ? richText.value.replace(/\{\{(\w+)}}/g, (_match, key: string) => String(content.value[key] ?? ''))
    : '',
);

async function submit() {
  saving.value = true;
  error.value = '';
  try {
    if (numberError.value) {
      throw new Error(numberError.value);
    }
    if (!paddedSequence.value) {
      throw new Error('Nomor urut surat wajib diisi.');
    }
    await validateCurrentSequence();
    const letter = await letters.createLetter({
      categoryId: selectedCategoryId.value,
      letterTypeId: selectedLetterTypeId.value || undefined,
      templateId: selectedTemplateId.value,
      content: content.value,
      htmlContent: normalizeTemplateTableBorders(richText.value),
      approverId: form.approverId || undefined,
    });
    if (submitForReview.value && form.approverId) {
      await approvalService.submit(letter.id, form.approverId);
    }
    await router.push('/letters');
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Unable to save letter';
  } finally {
    saving.value = false;
  }
}

async function handlePreview() {
  showPreview.value = true;
  await refreshStyledPreview();
}

async function refreshStyledPreview() {
  previewError.value = '';
  if (!selectedCategoryId.value || !selectedTemplateId.value || !hasVariableContent.value) {
    clearPreviewPdf();
    return;
  }

  const requestId = ++previewRequestId;
  previewLoading.value = true;
  try {
    const response = await letters.previewDraftPdf({
      categoryId: selectedCategoryId.value,
      letterTypeId: selectedLetterTypeId.value || undefined,
      templateId: selectedTemplateId.value,
      content: content.value,
      htmlContent: normalizeTemplateTableBorders(richText.value),
    });
    if (requestId !== previewRequestId) return;
    clearPreviewPdf();
    previewPdfUrl.value = URL.createObjectURL(response.data);
  } catch (err) {
    if (requestId !== previewRequestId) return;
    previewError.value = getApiError(err);
  } finally {
    if (requestId === previewRequestId) previewLoading.value = false;
  }
}

async function refreshPreviewNumber(validateManual = true) {
  numberError.value = '';
  if (!selectedCategoryId.value || !letterDate.value) return;

  const requestId = ++numberRequestId;
  try {
    if (!validateManual || !paddedSequence.value) {
      const suggestion = await letters.nextSequence({
        categoryId: selectedCategoryId.value,
        letterTypeId: selectedLetterTypeId.value || undefined,
        letterDate: letterDate.value,
      });
      if (requestId !== numberRequestId) return;
      nextSequenceSuggestion.value = suggestion.displaySequence;
      return;
    }

    const number = await letters.validateSequence({
      categoryId: selectedCategoryId.value,
      letterTypeId: selectedLetterTypeId.value || undefined,
      letterDate: letterDate.value,
      sequenceNumber: paddedSequence.value,
    });
    if (requestId !== numberRequestId) return;
    if (content.value.letter_sequence !== number.displaySequence) {
      content.value = { ...content.value, letter_sequence: number.displaySequence };
    }
  } catch (err) {
    if (requestId !== numberRequestId) return;
    numberError.value = getApiError(err);
  }
}

async function validateCurrentSequence() {
  await letters.validateSequence({
    categoryId: selectedCategoryId.value,
    letterTypeId: selectedLetterTypeId.value || undefined,
    letterDate: letterDate.value,
    sequenceNumber: paddedSequence.value,
  });
}

function syncNumberingVariables() {
  const values = {
    letter_number: fullLetterNumber.value,
    sequence_number: paddedSequence.value ? Number(paddedSequence.value) : '',
    letter_sequence: paddedSequence.value,
    letter_type_code: letterTypeCode.value,
    letter_category_code: selectedCategory.value?.categoryCode ?? '',
    letter_month_roman: letterMonthRoman.value,
    letter_year: letterYear.value,
  };

  if (Object.entries(values).some(([key, value]) => content.value[key] !== value)) {
    content.value = { ...content.value, ...values };
  }
}

function toLocalDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

const romanMonths = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

function clearPreviewPdf() {
  if (previewPdfUrl.value) URL.revokeObjectURL(previewPdfUrl.value);
  previewPdfUrl.value = '';
}

const refreshStyledPreviewDebounced = useDebounceFn(refreshStyledPreview, 650);
const refreshPreviewNumberDebounced = useDebounceFn(() => refreshPreviewNumber(true), 450);
const refreshNextSequenceDebounced = useDebounceFn(() => refreshPreviewNumber(false), 450);

watch([fullLetterNumber, paddedSequence, letterTypeCode, letterMonthRoman, letterYear], syncNumberingVariables, {
  immediate: true,
});

watch([selectedCategoryId, selectedLetterTypeId, letterDate], () => {
  nextSequenceSuggestion.value = '';
  void refreshNextSequenceDebounced();
});

watch([selectedCategoryId, selectedLetterTypeId, letterDate, paddedSequence], () => {
  if (paddedSequence.value) void refreshPreviewNumberDebounced();
});

watch(
  [selectedCategoryId, selectedLetterTypeId, selectedTemplateId, content],
  () => {
    syncNumberingVariables();
    void refreshStyledPreviewDebounced();
  },
  { deep: true },
);

onUnmounted(() => {
  previewRequestId += 1;
  clearPreviewPdf();
});
</script>

<template>
  <form class="mx-auto grid max-w-5xl gap-5" @submit.prevent="submit">
    <section class="space-y-5">
      <div class="surface rounded-lg p-5">
        <h2 class="text-base font-semibold text-ink-900">Letter Setup</h2>
        <div class="mt-4 grid gap-4 sm:grid-cols-2">
          <label>
            <span class="text-sm font-medium">Category</span>
            <select v-model="selectedCategoryId" class="field mt-1" required>
              <option value="">Select category</option>
              <option v-for="category in activeCategories" :key="category.id" :value="category.id">{{ category.categoryCode }} - {{ category.categoryName }}</option>
            </select>
          </label>
          <label>
            <span class="text-sm font-medium">Letter Type</span>
            <select v-model="selectedLetterTypeId" class="field mt-1" :required="filteredLetterTypes.length > 0" :disabled="!selectedCategoryId">
              <option value="">Select type</option>
              <option v-for="letterType in filteredLetterTypes" :key="letterType.id" :value="letterType.id">
                {{ letterType.typeCode }} - {{ letterType.typeName }}
              </option>
            </select>
          </label>
          <label>
            <span class="text-sm font-medium">Template</span>
            <select v-model="selectedTemplateId" class="field mt-1" required>
              <option value="">Select template</option>
              <option v-for="template in filteredTemplates" :key="template.id" :value="template.id">
                {{ template.templateName }}{{ template.letterType ? ` (${template.letterType.typeCode})` : '' }} v{{ template.version }}
              </option>
            </select>
          </label>
        </div>
        <div class="mt-4 grid gap-4 sm:grid-cols-2">
          <label>
            <span class="text-sm font-medium">Approver</span>
            <select v-model="form.approverId" class="field mt-1">
              <option value="">Select approver</option>
              <option v-for="approver in approvers" :key="approver.id" :value="approver.id">{{ approver.name }}</option>
            </select>
          </label>
          <label class="flex items-end gap-2 pb-2 text-sm text-ink-700">
            <input v-model="submitForReview" type="checkbox" :disabled="!form.approverId" />
            Submit for review after save
          </label>
        </div>
      </div>
      <div class="surface rounded-lg p-5">
        <h2 class="text-base font-semibold text-ink-900">Variables</h2>
        <DynamicForm
          v-model="content"
          class="mt-4"
          :fields="placeholders"
          :readonly-fields="readonlyVariableFields"
          :helper-texts="dynamicFormHelperTexts"
        />
        <p v-if="numberError" class="mt-3 rounded-md bg-rose-50 px-3 py-2 text-sm text-rose-700">{{ numberError }}</p>
      </div>
      <div class="surface rounded-lg p-5">
        <h2 class="text-base font-semibold text-ink-900">Rich Text Content</h2>
        <RichTextEditor v-model="richText" class="mt-4" />
      </div>
      <p v-if="error" class="rounded-md bg-rose-50 px-3 py-2 text-sm text-rose-700">{{ error }}</p>
      <div class="flex flex-wrap gap-3">
        <button class="btn-secondary" :disabled="previewLoading" type="button" @click="handlePreview">
          Preview
        </button>
        <button class="btn-primary" :disabled="saving" type="submit">
          {{ submitForReview ? 'Save and submit' : 'Save draft' }}
        </button>
      </div>
    </section>
    <LetterPreview
      v-model:show="showPreview"
      :content="textPreview"
      :pdf-url="previewPdfUrl"
      :loading="previewLoading"
      :error="previewError"
      blank-when-empty
    />
  </form>
</template>
