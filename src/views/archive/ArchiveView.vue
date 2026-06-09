<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import DataTable from '@/components/ui/DataTable.vue';
import StatusBadge from '@/components/ui/StatusBadge.vue';
import { useArchiveStore } from '@/stores/archive.store';
import { archiveService } from '@/services/archive.service';
import { formatDate } from '@/utils/format';
import type { AuditLog } from '@/types';

const archive = useArchiveStore();
const filters = reactive({ search: '', status: '' });
const history = ref<AuditLog[]>([]);
const historyTitle = ref('');

onMounted(() => archive.search());

function search() {
  archive.search(Object.fromEntries(Object.entries(filters).filter(([, value]) => value)));
}

async function download(id: string, type: 'pdf' | 'docx') {
  const response = await archiveService.download(id, type);
  const url = URL.createObjectURL(response.data);
  const link = document.createElement('a');
  link.href = url;
  link.download = `letter-${id}.${type}`;
  link.click();
  URL.revokeObjectURL(url);
}

async function viewHistory(id: string, letterNumber?: string | null) {
  historyTitle.value = letterNumber ?? 'Draft letter';
  history.value = await archiveService.history(id);
}
</script>

<template>
  <div class="space-y-5">
    <form class="surface grid gap-3 rounded-lg p-4 sm:grid-cols-[1fr_220px_auto]" @submit.prevent="search">
      <input v-model="filters.search" class="field" placeholder="Search number or template" />
      <select v-model="filters.status" class="field">
        <option value="">All status</option>
        <option value="PUBLISHED">Published</option>
        <option value="APPROVED">Approved</option>
        <option value="CANCELLED">Cancelled</option>
      </select>
      <button class="btn-primary" type="submit">Search</button>
    </form>
    <DataTable
      :columns="[
        { key: 'letterNumber', label: 'Number' },
        { key: 'category', label: 'Category' },
        { key: 'status', label: 'Status' },
        { key: 'createdAt', label: 'Created' },
      ]"
      :rows="archive.items"
      :loading="archive.loading"
    >
      <template #cell-category="{ row }">{{ row.category?.categoryName ?? '-' }}</template>
      <template #cell-status="{ value }"><StatusBadge :status="String(value)" /></template>
      <template #cell-createdAt="{ value }">{{ formatDate(String(value)) }}</template>
      <template #actions="{ row }">
        <div class="flex justify-end gap-2">
          <button class="btn-secondary h-8 px-3" type="button" @click="viewHistory(String(row.id), row.letterNumber as string | null)">History</button>
          <button class="btn-secondary h-8 px-3" type="button" @click="download(String(row.id), 'pdf')">PDF</button>
          <button class="btn-secondary h-8 px-3" type="button" @click="download(String(row.id), 'docx')">DOCX</button>
        </div>
      </template>
    </DataTable>
    <section v-if="history.length" class="surface rounded-lg p-5">
      <h2 class="text-base font-semibold text-ink-900">History: {{ historyTitle }}</h2>
      <div class="mt-4 space-y-4">
        <article v-for="item in history" :key="item.id" class="border-l-2 border-brand-100 pl-4">
          <p class="text-sm font-semibold text-ink-900">{{ item.action }} {{ item.entity }}</p>
          <p class="text-xs text-ink-500">{{ item.user?.name ?? 'System' }} · {{ formatDate(item.timestamp) }}</p>
        </article>
      </div>
    </section>
  </div>
</template>
