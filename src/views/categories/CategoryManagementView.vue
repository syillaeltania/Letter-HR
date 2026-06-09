<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue';
import DataTable from '@/components/ui/DataTable.vue';
import StatusBadge from '@/components/ui/StatusBadge.vue';
import ConfirmationDialog from '@/components/ui/ConfirmationDialog.vue';
import { useCategoryStore } from '@/stores/category.store';
import type { LetterCategory, LetterType } from '@/types';

const categories = useCategoryStore();
const editing = ref<LetterCategory | null>(null);
const deleting = ref<LetterCategory | null>(null);
const selectedCategoryId = ref('');
const editingType = ref<LetterType | null>(null);
const deletingType = ref<LetterType | null>(null);
const categoryForm = reactive({
  categoryName: '',
  categoryCode: '',
  description: '',
  numberingFormat: 'NW-{{sequence}}/{{type_code}}/HCM/{{roman_month}}/{{year}}',
  isActive: true,
});
const typeForm = reactive({
  typeName: '',
  typeCode: '',
  description: '',
  isActive: true,
});

onMounted(async () => {
  await categories.fetchCategories();
  selectedCategoryId.value = categories.items[0]?.id ?? '';
});

const selectedCategory = computed(() => categories.items.find((category) => category.id === selectedCategoryId.value) ?? null);
const selectedTypes = computed(() => selectedCategory.value?.types ?? []);

watch(selectedCategoryId, () => resetTypeForm());

function edit(category: LetterCategory) {
  editing.value = category;
  selectedCategoryId.value = category.id;
  Object.assign(categoryForm, {
    categoryName: category.categoryName,
    categoryCode: category.categoryCode,
    description: category.description ?? '',
    numberingFormat: category.numberingFormat,
    isActive: category.isActive,
  });
}

function resetCategoryForm() {
  editing.value = null;
  Object.assign(categoryForm, {
    categoryName: '',
    categoryCode: '',
    description: '',
    numberingFormat: 'NW-{{sequence}}/{{type_code}}/HCM/{{roman_month}}/{{year}}',
    isActive: true,
  });
}

async function saveCategory() {
  await categories.saveCategory({ id: editing.value?.id, ...categoryForm });
  resetCategoryForm();
  if (!selectedCategoryId.value) selectedCategoryId.value = categories.items[0]?.id ?? '';
}

function editType(letterType: LetterType) {
  editingType.value = letterType;
  Object.assign(typeForm, {
    typeName: letterType.typeName,
    typeCode: letterType.typeCode,
    description: letterType.description ?? '',
    isActive: letterType.isActive,
  });
}

function resetTypeForm() {
  editingType.value = null;
  Object.assign(typeForm, {
    typeName: '',
    typeCode: '',
    description: '',
    isActive: true,
  });
}

async function saveType() {
  if (!selectedCategory.value) return;
  await categories.saveType(selectedCategory.value.id, { id: editingType.value?.id, categoryId: selectedCategory.value.id, ...typeForm });
  resetTypeForm();
}

async function confirmDeleteCategory() {
  if (!deleting.value) return;
  await categories.removeCategory(deleting.value.id);
  if (selectedCategoryId.value === deleting.value.id) selectedCategoryId.value = categories.items[0]?.id ?? '';
  deleting.value = null;
}

async function confirmDeleteType() {
  if (!deletingType.value || !selectedCategory.value) return;
  await categories.removeType(selectedCategory.value.id, deletingType.value.id);
  deletingType.value = null;
}
</script>

<template>
  <div class="space-y-5">
    <div class="grid gap-5 xl:grid-cols-[1fr_420px]">
      <DataTable
        :columns="[
          { key: 'categoryCode', label: 'Kode Kategori' },
          { key: 'categoryName', label: 'Kategori Surat' },
          { key: 'numberingFormat', label: 'Format Nomor' },
          { key: 'isActive', label: 'Status' },
        ]"
        :rows="categories.items"
        :loading="categories.loading"
      >
        <template #cell-isActive="{ value }"><StatusBadge :status="value ? 'ACTIVE' : 'INACTIVE'" /></template>
        <template #actions="{ row }">
          <div class="flex justify-end gap-2">
            <button class="btn-secondary h-8 px-3" type="button" @click="edit(row as LetterCategory)">Edit</button>
            <button class="btn-secondary h-8 px-3" type="button" @click="deleting = row as LetterCategory">Delete</button>
          </div>
        </template>
      </DataTable>

      <form class="surface rounded-lg p-5" @submit.prevent="saveCategory">
        <h2 class="text-base font-semibold text-ink-900">{{ editing ? 'Edit Kategori Surat' : 'Tambah Kategori Surat' }}</h2>
        <label class="mt-4 block">
          <span class="text-sm font-medium">Nama Kategori</span>
          <input v-model="categoryForm.categoryName" class="field mt-1" required />
        </label>
        <label class="mt-4 block">
          <span class="text-sm font-medium">Kode Kategori</span>
          <input v-model="categoryForm.categoryCode" class="field mt-1" required />
        </label>
        <label class="mt-4 block">
          <span class="text-sm font-medium">Deskripsi</span>
          <textarea v-model="categoryForm.description" class="field mt-1 min-h-20" />
        </label>
        <label class="mt-4 block">
          <span class="text-sm font-medium">Format Nomor</span>
          <input v-model="categoryForm.numberingFormat" class="field mt-1" required />
        </label>
        <label class="mt-4 flex items-center gap-2 text-sm"><input v-model="categoryForm.isActive" type="checkbox" /> Active</label>
        <div class="mt-5 flex gap-2">
          <button class="btn-primary flex-1" type="submit">Save category</button>
          <button v-if="editing" class="btn-secondary" type="button" @click="resetCategoryForm">Cancel</button>
        </div>
      </form>
    </div>

    <section class="grid gap-5 xl:grid-cols-[280px_minmax(0,1fr)_420px]">
      <aside class="surface rounded-lg p-3">
        <p class="px-2 py-2 text-xs font-semibold uppercase text-ink-500">Sub Menu Kategori</p>
        <nav class="space-y-1">
          <button
            v-for="category in categories.items"
            :key="category.id"
            class="flex w-full items-center justify-between gap-3 rounded-md px-3 py-2 text-left text-sm hover:bg-ink-50"
            :class="selectedCategoryId === category.id ? 'bg-brand-50 text-brand-700' : 'text-ink-700'"
            type="button"
            @click="selectedCategoryId = category.id"
          >
            <span>
              <span class="block font-semibold">{{ category.categoryCode }}</span>
              <span class="block text-xs text-ink-500">{{ category.categoryName }}</span>
            </span>
            <span class="rounded-full bg-white px-2 py-0.5 text-xs font-semibold ring-1 ring-ink-100">{{ category.types?.length ?? 0 }}</span>
          </button>
        </nav>
      </aside>

      <div class="surface overflow-hidden rounded-lg">
        <div class="border-b border-ink-100 px-4 py-3">
          <h2 class="text-base font-semibold text-ink-900">Jenis Surat {{ selectedCategory ? `- ${selectedCategory.categoryName}` : '' }}</h2>
          <p class="mt-1 text-xs text-ink-500">Kode jenis surat dipakai di nomor, sementara sequence tetap mengikuti kategori induk.</p>
        </div>
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-ink-100">
            <thead>
              <tr class="text-left text-xs font-semibold uppercase text-ink-500">
                <th class="px-4 py-3">Kode Surat</th>
                <th class="px-4 py-3">Jenis Surat</th>
                <th class="px-4 py-3">Status</th>
                <th class="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-ink-100 bg-white">
              <tr v-for="letterType in selectedTypes" :key="letterType.id" class="hover:bg-ink-50/60">
                <td class="px-4 py-3 text-sm font-semibold text-ink-900">{{ letterType.typeCode }}</td>
                <td class="px-4 py-3 text-sm text-ink-700">{{ letterType.typeName }}</td>
                <td class="px-4 py-3"><StatusBadge :status="letterType.isActive ? 'ACTIVE' : 'INACTIVE'" /></td>
                <td class="px-4 py-3 text-right">
                  <div class="flex justify-end gap-2">
                    <button class="btn-secondary h-8 px-3" type="button" @click="editType(letterType)">Edit</button>
                    <button class="btn-secondary h-8 px-3" type="button" @click="deletingType = letterType">Delete</button>
                  </div>
                </td>
              </tr>
              <tr v-if="!selectedTypes.length">
                <td colspan="4" class="px-4 py-10 text-center text-sm text-ink-500">Belum ada jenis surat untuk kategori ini.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <form class="surface rounded-lg p-5" @submit.prevent="saveType">
        <h2 class="text-base font-semibold text-ink-900">{{ editingType ? 'Edit Jenis Surat' : 'Tambah Jenis Surat' }}</h2>
        <p class="mt-1 text-sm text-ink-500">{{ selectedCategory?.categoryName ?? 'Pilih kategori terlebih dahulu' }}</p>
        <label class="mt-4 block">
          <span class="text-sm font-medium">Nama Jenis Surat</span>
          <input v-model="typeForm.typeName" class="field mt-1" :disabled="!selectedCategory" required />
        </label>
        <label class="mt-4 block">
          <span class="text-sm font-medium">Kode Surat</span>
          <input v-model="typeForm.typeCode" class="field mt-1" :disabled="!selectedCategory" required />
        </label>
        <label class="mt-4 block">
          <span class="text-sm font-medium">Deskripsi</span>
          <textarea v-model="typeForm.description" class="field mt-1 min-h-20" :disabled="!selectedCategory" />
        </label>
        <label class="mt-4 flex items-center gap-2 text-sm"><input v-model="typeForm.isActive" type="checkbox" :disabled="!selectedCategory" /> Active</label>
        <div class="mt-5 flex gap-2">
          <button class="btn-primary flex-1" :disabled="!selectedCategory" type="submit">Save type</button>
          <button v-if="editingType" class="btn-secondary" type="button" @click="resetTypeForm">Cancel</button>
        </div>
      </form>
    </section>

    <ConfirmationDialog
      :open="Boolean(deleting)"
      title="Delete category"
      :message="`Delete ${deleting?.categoryName ?? 'this category'}?`"
      confirm-label="Delete"
      @cancel="deleting = null"
      @confirm="confirmDeleteCategory"
    />
    <ConfirmationDialog
      :open="Boolean(deletingType)"
      title="Delete letter type"
      :message="`Delete ${deletingType?.typeCode ?? 'this type'}?`"
      confirm-label="Delete"
      @cancel="deletingType = null"
      @confirm="confirmDeleteType"
    />
  </div>
</template>
