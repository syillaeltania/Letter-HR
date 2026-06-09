<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { Bar, Doughnut } from 'vue-chartjs';
import { Chart as ChartJS, ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend } from 'chart.js';
import { useLetterStore } from '@/stores/letter.store';
import { useCategoryStore } from '@/stores/category.store';
import StatusBadge from '@/components/ui/StatusBadge.vue';
import { formatDate } from '@/utils/format';
import { healthService, type HealthResponse } from '@/services/health.service';

ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend);

const letters = useLetterStore();
const categories = useCategoryStore();
const health = ref<HealthResponse | null>(null);
const healthError = ref('');

onMounted(async () => {
  await Promise.allSettled([
    letters.fetchLetters(),
    categories.fetchCategories(),
    healthService
      .check()
      .then((response) => {
        health.value = response;
      })
      .catch(() => {
        healthError.value = 'Backend connection failed';
      }),
  ]);
});

const stats = computed(() => [
  { label: 'Total Letters', value: letters.items.length },
  { label: 'Pending Approval', value: letters.items.filter((item) => item.status === 'REVIEW').length },
  { label: 'Published Letters', value: letters.items.filter((item) => item.status === 'PUBLISHED').length },
  { label: 'Categories', value: categories.items.length },
]);

const monthlyData = computed(() => ({
  labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
  datasets: [{ label: 'Letters', data: [12, 16, 9, 18, 22, letters.items.length], backgroundColor: '#1677c8' }],
}));

const statusData = computed(() => ({
  labels: ['Draft', 'Review', 'Approved', 'Published'],
  datasets: [{ data: ['DRAFT', 'REVIEW', 'APPROVED', 'PUBLISHED'].map((s) => letters.items.filter((l) => l.status === s).length), backgroundColor: ['#38bdf8', '#f59e0b', '#10b981', '#1677c8'] }],
}));
</script>

<template>
  <div class="space-y-6">
    <section class="surface flex flex-col justify-between gap-3 rounded-lg p-4 sm:flex-row sm:items-center">
      <div>
        <p class="text-sm font-semibold text-ink-900">Backend Connection</p>
        <p class="text-xs text-ink-500">{{ health?.service ?? 'letter-generator-backend' }}</p>
      </div>
      <span
        class="inline-flex w-fit rounded-full px-3 py-1 text-xs font-semibold ring-1"
        :class="health?.status === 'ok' ? 'bg-emerald-50 text-emerald-700 ring-emerald-100' : 'bg-rose-50 text-rose-700 ring-rose-100'"
      >
        {{ health?.status === 'ok' ? 'Connected' : healthError || 'Checking' }}
      </span>
    </section>
    <section class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <div v-for="item in stats" :key="item.label" class="surface rounded-lg p-5">
        <p class="text-sm font-medium text-ink-500">{{ item.label }}</p>
        <p class="mt-3 text-3xl font-semibold text-ink-900">{{ item.value }}</p>
      </div>
    </section>
    <section class="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
      <div class="surface rounded-lg p-5">
        <h2 class="text-base font-semibold text-ink-900">Monthly Letters</h2>
        <Bar class="mt-4 max-h-80" :data="monthlyData" />
      </div>
      <div class="surface rounded-lg p-5">
        <h2 class="text-base font-semibold text-ink-900">Approval Status</h2>
        <Doughnut class="mt-4 max-h-80" :data="statusData" />
      </div>
    </section>
    <section class="surface rounded-lg p-5">
      <h2 class="text-base font-semibold text-ink-900">Recent Activities</h2>
      <div class="mt-4 divide-y divide-ink-100">
        <div v-for="letter in letters.items.slice(0, 5)" :key="letter.id" class="flex items-center justify-between py-3">
          <div>
            <p class="text-sm font-medium text-ink-900">{{ letter.letterNumber ?? 'Draft letter' }}</p>
            <p class="text-xs text-ink-500">{{ formatDate(letter.createdAt) }}</p>
          </div>
          <StatusBadge :status="letter.status" />
        </div>
      </div>
    </section>
  </div>
</template>
