<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { useDebounceFn } from '@vueuse/core';
import StatusBadge from '@/components/ui/StatusBadge.vue';
import { archiveService } from '@/services/archive.service';
import { useCategoryStore } from '@/stores/category.store';
import { useOutgoingLetterNumberStore } from '@/stores/outgoingLetterNumber.store';
import { useUserStore } from '@/stores/user.store';
import type { AuditLog, OutgoingLetterNumber } from '@/types';
import { formatDate } from '@/utils/format';

const outgoing = useOutgoingLetterNumberStore();
const categories = useCategoryStore();
const users = useUserStore();
const selected = ref<OutgoingLetterNumber | null>(null);
const history = ref<AuditLog[]>([]);
const historyLoading = ref(false);
const actionError = ref('');

const years = computed(() => {
  const current = new Date().getFullYear();
  return Array.from({ length: 5 }, (_item, index) => String(current - index));
});
const months = [
  { value: '1', label: 'Januari' },
  { value: '2', label: 'Februari' },
  { value: '3', label: 'Maret' },
  { value: '4', label: 'April' },
  { value: '5', label: 'Mei' },
  { value: '6', label: 'Juni' },
  { value: '7', label: 'Juli' },
  { value: '8', label: 'Agustus' },
  { value: '9', label: 'September' },
  { value: '10', label: 'Oktober' },
  { value: '11', label: 'November' },
  { value: '12', label: 'Desember' },
];
const statuses = ['DRAFT', 'REVIEW', 'APPROVED', 'PUBLISHED', 'CANCELLED'];
const categoryCounts = computed(() => {
  return new Map(outgoing.summary.totalByCategory.map((item) => [item.categoryId, item.total]));
});
const categorySubmenus = computed(() => [
  { id: '', label: 'Semua Kategori', code: 'ALL', total: outgoing.summary.totalLetters },
  ...categories.items
    .filter((category) => category.isActive)
    .slice()
    .sort((a, b) => a.categoryCode.localeCompare(b.categoryCode))
    .map((category) => ({
      id: category.id,
      label: category.categoryName,
      code: category.categoryCode,
      total: categoryCounts.value.get(category.id) ?? 0,
    })),
]);
const selectedCategoryLabel = computed(
  () => categorySubmenus.value.find((category) => category.id === outgoing.filters.categoryId)?.label ?? 'Semua Kategori',
);
const filteredLetterTypes = computed(() => {
  const source = outgoing.filters.categoryId
    ? categories.items.find((category) => category.id === outgoing.filters.categoryId)?.types ?? []
    : categories.items.flatMap((category) => category.types ?? []);
  return source.filter((letterType) => letterType.isActive);
});

onMounted(async () => {
  await Promise.allSettled([
    categories.fetchCategories(),
    users.fetchUsers(),
    outgoing.fetchOutgoingLetterNumbers(),
    outgoing.fetchSummary(),
  ]);
  outgoing.listenRealtimeUpdates();
});

onUnmounted(() => outgoing.stopRealtimeUpdates());

const refreshDebounced = useDebounceFn(async () => {
  await Promise.all([outgoing.fetchOutgoingLetterNumbers(), outgoing.fetchSummary()]);
}, 350);

watch(
  () => ({ ...outgoing.filters }),
  () => {
    void refreshDebounced();
  },
  { deep: true },
);

async function exportExcel() {
  const response = await outgoing.exportExcel();
  downloadBlob(response.data, `data-nomor-surat-keluar-${outgoing.filters.year || 'all'}.csv`);
}

async function download(item: OutgoingLetterNumber, type: 'pdf' | 'docx') {
  actionError.value = '';
  try {
    const response = await archiveService.download(item.id, type);
    const safeNumber = item.letterNumber.replaceAll('/', '-');
    downloadBlob(response.data, `${safeNumber}.${type}`);
  } catch (err) {
    actionError.value = err instanceof Error ? err.message : `File ${type.toUpperCase()} belum tersedia`;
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

async function showHistory(item: OutgoingLetterNumber) {
  selected.value = item;
  historyLoading.value = true;
  actionError.value = '';
  try {
    history.value = await archiveService.history(item.id);
  } catch (err) {
    history.value = [];
    actionError.value = err instanceof Error ? err.message : 'Unable to load letter history';
  } finally {
    historyLoading.value = false;
  }
}

function changePage(page: number) {
  outgoing.setFilters({ page });
}

function selectCategory(categoryId: string) {
  outgoing.setFilters({ categoryId, letterTypeId: '' });
}

function rowNumber(item: OutgoingLetterNumber) {
  const index = outgoing.items.findIndex((row) => row.id === item.id);
  return (outgoing.meta.page - 1) * outgoing.meta.limit + index + 1;
}
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-col justify-between gap-3 lg:flex-row lg:items-end">
      <div>
        <h1 class="text-2xl font-semibold text-ink-900">Data Nomor Surat Keluar</h1>
        <p class="mt-1 text-sm text-ink-500">Daftar nomor surat keluar yang telah dibuat oleh sistem.</p>
      </div>
      <button class="btn-primary" type="button" @click="exportExcel">Export Excel</button>
    </div>

    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <section class="surface rounded-lg p-5">
        <p class="text-sm text-ink-500">Total Surat</p>
        <p class="mt-2 text-3xl font-semibold text-ink-900">{{ outgoing.summary.totalLetters }}</p>
      </section>
      <section class="surface rounded-lg p-5">
        <p class="text-sm text-ink-500">Published</p>
        <p class="mt-2 text-3xl font-semibold text-emerald-700">{{ outgoing.summary.totalPublished }}</p>
      </section>
      <section class="surface rounded-lg p-5">
        <p class="text-sm text-ink-500">Draft</p>
        <p class="mt-2 text-3xl font-semibold text-sky-700">{{ outgoing.summary.totalDraft }}</p>
      </section>
      <section class="surface rounded-lg p-5">
        <p class="text-sm text-ink-500">Cancelled</p>
        <p class="mt-2 text-3xl font-semibold text-rose-700">{{ outgoing.summary.totalCancelled }}</p>
      </section>
    </div>

    <section class="surface rounded-lg p-5">
      <div class="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <label>
          <span class="text-sm font-medium">Search</span>
          <input v-model="outgoing.filters.search" class="field mt-1" placeholder="Nomor, karyawan, perihal..." />
        </label>
        <label>
          <span class="text-sm font-medium">Tahun</span>
          <select v-model="outgoing.filters.year" class="field mt-1">
            <option value="">Semua tahun</option>
            <option v-for="year in years" :key="year" :value="year">{{ year }}</option>
          </select>
        </label>
        <label>
          <span class="text-sm font-medium">Bulan</span>
          <select v-model="outgoing.filters.month" class="field mt-1">
            <option value="">Semua bulan</option>
            <option v-for="month in months" :key="month.value" :value="month.value">{{ month.label }}</option>
          </select>
        </label>
        <label>
          <span class="text-sm font-medium">Jenis Surat</span>
          <select v-model="outgoing.filters.letterTypeId" class="field mt-1">
            <option value="">Semua jenis surat</option>
            <option v-for="letterType in filteredLetterTypes" :key="letterType.id" :value="letterType.id">
              {{ letterType.typeCode }} - {{ letterType.typeName }}
            </option>
          </select>
        </label>
        <label>
          <span class="text-sm font-medium">Status</span>
          <select v-model="outgoing.filters.status" class="field mt-1">
            <option value="">Semua status</option>
            <option v-for="status in statuses" :key="status" :value="status">{{ status }}</option>
          </select>
        </label>
        <label>
          <span class="text-sm font-medium">Pembuat</span>
          <select v-model="outgoing.filters.createdBy" class="field mt-1">
            <option value="">Semua pembuat</option>
            <option v-for="user in users.items" :key="user.id" :value="user.id">{{ user.name }}</option>
          </select>
        </label>
        <label>
          <span class="text-sm font-medium">Urutan</span>
          <select v-model="outgoing.filters.sortOrder" class="field mt-1">
            <option value="desc">Terbaru</option>
            <option value="asc">Terlama</option>
          </select>
        </label>
      </div>
      <button class="btn-secondary mt-4" type="button" @click="outgoing.resetFilters">Reset filter</button>
    </section>

    <p v-if="outgoing.error || actionError" class="rounded-md bg-rose-50 px-3 py-2 text-sm text-rose-700">
      {{ outgoing.error || actionError }}
    </p>

    <section class="grid gap-5 lg:grid-cols-[280px_minmax(0,1fr)]">
      <aside class="surface rounded-lg p-3">
        <p class="px-2 py-2 text-xs font-semibold uppercase text-ink-500">Kategori Surat</p>
        <nav class="max-h-[680px] space-y-1 overflow-y-auto">
          <button
            v-for="category in categorySubmenus"
            :key="category.id || 'all'"
            class="flex w-full items-center justify-between gap-3 rounded-md px-3 py-2 text-left text-sm hover:bg-ink-50"
            :class="outgoing.filters.categoryId === category.id ? 'bg-brand-50 text-brand-700' : 'text-ink-700'"
            type="button"
            @click="selectCategory(category.id)"
          >
            <span>
              <span class="block font-semibold">{{ category.code }}</span>
              <span class="block text-xs text-ink-500">{{ category.label }}</span>
            </span>
            <span class="rounded-full bg-white px-2 py-0.5 text-xs font-semibold ring-1 ring-ink-100">{{ category.total }}</span>
          </button>
        </nav>
      </aside>

      <div class="surface overflow-hidden rounded-lg">
        <div class="flex flex-col justify-between gap-2 border-b border-ink-100 px-4 py-3 sm:flex-row sm:items-center">
          <div>
            <p class="text-sm font-semibold text-ink-900">{{ selectedCategoryLabel }}</p>
            <p class="text-xs text-ink-500">Urutan mengikuti tanggal dibuat surat: {{ outgoing.filters.sortOrder === 'asc' ? 'terlama ke terbaru' : 'terbaru ke terlama' }}.</p>
          </div>
          <p class="text-xs text-ink-500">Total {{ outgoing.meta.total }} data</p>
        </div>
        <div v-if="outgoing.loading" class="px-4 py-12 text-center text-sm text-ink-500">Loading data...</div>
        <div v-else-if="!outgoing.items.length" class="px-4 py-12 text-center">
          <p class="text-base font-semibold text-ink-900">Belum ada nomor surat keluar</p>
          <p class="mt-1 text-sm text-ink-500">Data akan muncul otomatis setelah surat dibuat atau dipublish.</p>
        </div>
        <div v-else>
          <div class="overflow-x-auto">
            <table class="min-w-full divide-y divide-ink-100">
              <thead>
                <tr class="text-left text-xs font-semibold uppercase text-ink-500">
                  <th class="px-4 py-3">No</th>
                  <th class="px-4 py-3">Nomor Surat</th>
                  <th class="px-4 py-3">Sequence</th>
                  <th class="px-4 py-3">Tanggal Dibuat</th>
                  <th class="px-4 py-3">Kode Surat</th>
                  <th class="px-4 py-3">Jenis Surat</th>
                  <th class="px-4 py-3">Kategori</th>
                  <th class="px-4 py-3">Perihal</th>
                  <th class="px-4 py-3">Nama Karyawan/Tujuan</th>
                  <th class="px-4 py-3">Dibuat Oleh</th>
                  <th class="px-4 py-3">Status</th>
                  <th class="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-ink-100 bg-white">
                <tr v-for="item in outgoing.items" :key="item.id" class="hover:bg-ink-50/60">
                  <td class="px-4 py-3 text-sm text-ink-700">{{ rowNumber(item) }}</td>
                  <td class="px-4 py-3 text-sm font-semibold text-ink-900">{{ item.letterNumber }}</td>
                  <td class="px-4 py-3 text-sm text-ink-700">{{ item.sequenceNumber ?? '-' }}</td>
                  <td class="px-4 py-3 text-sm text-ink-700">{{ formatDate(item.createdAt) }}</td>
                  <td class="px-4 py-3 text-sm font-semibold text-ink-900">{{ item.typeCode }}</td>
                  <td class="px-4 py-3 text-sm text-ink-700">{{ item.letterType }}</td>
                  <td class="px-4 py-3 text-sm text-ink-700">{{ item.category }}</td>
                  <td class="px-4 py-3 text-sm text-ink-700">{{ item.subject }}</td>
                  <td class="px-4 py-3 text-sm text-ink-700">{{ item.employeeName }}</td>
                  <td class="px-4 py-3 text-sm text-ink-700">{{ item.createdBy }}</td>
                  <td class="px-4 py-3"><StatusBadge :status="item.status" /></td>
                  <td class="px-4 py-3 text-right">
                    <div class="flex justify-end gap-2">
                      <button class="btn-secondary h-8 px-3" type="button" @click="selected = item">Detail</button>
                      <button class="btn-secondary h-8 px-3" type="button" @click="download(item, 'pdf')">PDF</button>
                      <button class="btn-secondary h-8 px-3" type="button" @click="download(item, 'docx')">DOCX</button>
                      <button class="btn-secondary h-8 px-3" type="button" @click="showHistory(item)">Riwayat</button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>

    <div class="flex items-center justify-between">
      <p class="text-sm text-ink-500">Total {{ outgoing.meta.total }} data</p>
      <div class="flex gap-2">
        <button class="btn-secondary" :disabled="outgoing.meta.page <= 1" type="button" @click="changePage(outgoing.meta.page - 1)">Previous</button>
        <span class="rounded-md border border-ink-100 bg-white px-4 py-2 text-sm text-ink-700">
          {{ outgoing.meta.page }} / {{ outgoing.meta.totalPages }}
        </span>
        <button class="btn-secondary" :disabled="outgoing.meta.page >= outgoing.meta.totalPages" type="button" @click="changePage(outgoing.meta.page + 1)">Next</button>
      </div>
    </div>

    <section v-if="selected" class="surface rounded-lg p-5">
      <div class="flex items-start justify-between gap-4">
        <div>
          <h2 class="text-base font-semibold text-ink-900">{{ selected.letterNumber }}</h2>
          <p class="mt-1 text-sm text-ink-500">{{ selected.subject }} - {{ selected.employeeName }}</p>
        </div>
        <button class="btn-secondary" type="button" @click="selected = null; history = []">Close</button>
      </div>
      <dl class="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div><dt class="text-xs uppercase text-ink-500">Jenis</dt><dd class="mt-1 text-sm font-medium text-ink-900">{{ selected.letterType }}</dd></div>
        <div><dt class="text-xs uppercase text-ink-500">Kode Surat</dt><dd class="mt-1 text-sm font-medium text-ink-900">{{ selected.typeCode }}</dd></div>
        <div><dt class="text-xs uppercase text-ink-500">Sequence</dt><dd class="mt-1 text-sm font-medium text-ink-900">{{ selected.sequenceNumber ?? '-' }}</dd></div>
        <div><dt class="text-xs uppercase text-ink-500">Kategori</dt><dd class="mt-1 text-sm font-medium text-ink-900">{{ selected.category }}</dd></div>
        <div><dt class="text-xs uppercase text-ink-500">Dibuat Oleh</dt><dd class="mt-1 text-sm font-medium text-ink-900">{{ selected.createdBy }}</dd></div>
        <div><dt class="text-xs uppercase text-ink-500">Tanggal</dt><dd class="mt-1 text-sm font-medium text-ink-900">{{ formatDate(selected.createdAt) }}</dd></div>
      </dl>
      <div v-if="historyLoading" class="mt-4 text-sm text-ink-500">Loading history...</div>
      <div v-else-if="history.length" class="mt-4 border-t border-ink-100 pt-4">
        <h3 class="text-sm font-semibold text-ink-900">Riwayat Surat</h3>
        <ol class="mt-3 space-y-2">
          <li v-for="log in history" :key="log.id" class="text-sm text-ink-700">
            <span class="font-semibold">{{ log.action }}</span>
            <span class="text-ink-500"> oleh {{ log.user?.name ?? '-' }} pada {{ formatDate(log.timestamp) }}</span>
          </li>
        </ol>
      </div>
    </section>
  </div>
</template>
