import { computed, reactive, ref } from 'vue';
import { defineStore } from 'pinia';
import {
  outgoingLetterNumberService,
  type OutgoingLetterNumberFilters,
} from '@/services/outgoing-letter-number.service';
import { listenLetterEvents } from '@/services/socket.service';
import type { OutgoingLetterNumber, OutgoingLetterNumbersSummary, PaginatedMeta } from '@/types';

const currentYear = String(new Date().getFullYear());

export const useOutgoingLetterNumberStore = defineStore('outgoingLetterNumbers', () => {
  const items = ref<OutgoingLetterNumber[]>([]);
  const summary = ref<OutgoingLetterNumbersSummary>({
    totalLetters: 0,
    totalPublished: 0,
    totalDraft: 0,
    totalCancelled: 0,
    totalByCategory: [],
  });
  const meta = ref<PaginatedMeta>({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const loading = ref(false);
  const summaryLoading = ref(false);
  const error = ref('');
  const filters = reactive<OutgoingLetterNumberFilters>({
    year: currentYear,
    month: '',
    categoryId: '',
    letterTypeId: '',
    letterType: '',
    status: '',
    createdBy: '',
    search: '',
    sortBy: 'createdAt',
    sortOrder: 'desc',
    page: 1,
    limit: 10,
  });
  let stopRealtime: (() => void) | null = null;

  const groupedItems = computed(() => {
    const groups = new Map<string, OutgoingLetterNumber[]>();
    for (const item of items.value) {
      const key = item.letterType || 'Lainnya';
      groups.set(key, [...(groups.get(key) ?? []), item]);
    }
    return [...groups.entries()].map(([letterType, rows]) => ({ letterType, rows }));
  });

  async function fetchOutgoingLetterNumbers() {
    loading.value = true;
    error.value = '';
    try {
      const response = await outgoingLetterNumberService.getOutgoingLetterNumbers({ ...filters });
      items.value = response.data;
      meta.value = response.meta;
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Unable to load outgoing letter numbers';
    } finally {
      loading.value = false;
    }
  }

  async function fetchSummary() {
    summaryLoading.value = true;
    try {
      summary.value = await outgoingLetterNumberService.getSummary({
        year: filters.year,
        month: filters.month,
      });
    } finally {
      summaryLoading.value = false;
    }
  }

  function setFilters(next: Partial<OutgoingLetterNumberFilters>) {
    Object.assign(filters, next, { page: next.page ?? 1 });
  }

  function resetFilters() {
    Object.assign(filters, {
      year: currentYear,
      month: '',
      categoryId: '',
      letterTypeId: '',
      letterType: '',
      status: '',
      createdBy: '',
      search: '',
      sortBy: 'createdAt',
      sortOrder: 'desc',
      page: 1,
      limit: 10,
    });
  }

  async function exportExcel() {
    return outgoingLetterNumberService.exportExcel({ ...filters });
  }

  function listenRealtimeUpdates() {
    if (stopRealtime) return;
    stopRealtime = listenLetterEvents(async () => {
      await Promise.all([fetchOutgoingLetterNumbers(), fetchSummary()]);
    });
  }

  function stopRealtimeUpdates() {
    stopRealtime?.();
    stopRealtime = null;
  }

  return {
    items,
    groupedItems,
    summary,
    meta,
    loading,
    summaryLoading,
    error,
    filters,
    fetchOutgoingLetterNumbers,
    fetchSummary,
    setFilters,
    resetFilters,
    exportExcel,
    listenRealtimeUpdates,
    stopRealtimeUpdates,
  };
});
