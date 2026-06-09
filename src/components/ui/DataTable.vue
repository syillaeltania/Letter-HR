<script setup lang="ts" generic="T extends Record<string, unknown>">
defineProps<{
  columns: Array<{ key: keyof T | string; label: string }>;
  rows: T[];
  loading?: boolean;
}>();
</script>

<template>
  <div class="surface overflow-hidden rounded-lg">
    <div class="overflow-x-auto">
      <table class="min-w-full divide-y divide-ink-100">
        <thead class="bg-ink-50">
          <tr>
            <th v-for="column in columns" :key="String(column.key)" class="px-4 py-3 text-left text-xs font-semibold uppercase text-ink-500">
              {{ column.label }}
            </th>
            <th v-if="$slots.actions" class="px-4 py-3 text-right text-xs font-semibold uppercase text-ink-500">Actions</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-ink-100 bg-white">
          <tr v-if="loading">
            <td :colspan="columns.length + ($slots.actions ? 1 : 0)" class="px-4 py-8 text-center text-sm text-ink-500">Loading data...</td>
          </tr>
          <tr v-else-if="!rows.length">
            <td :colspan="columns.length + ($slots.actions ? 1 : 0)" class="px-4 py-8 text-center text-sm text-ink-500">No records found.</td>
          </tr>
          <tr v-for="(row, index) in rows" v-else :key="String(row.id ?? index)" class="hover:bg-ink-50/60">
            <td v-for="column in columns" :key="String(column.key)" class="whitespace-nowrap px-4 py-3 text-sm text-ink-700">
              <slot :name="`cell-${String(column.key)}`" :row="row" :value="row[column.key as keyof T]">
                {{ row[column.key as keyof T] ?? '-' }}
              </slot>
            </td>
            <td v-if="$slots.actions" class="whitespace-nowrap px-4 py-3 text-right text-sm">
              <slot name="actions" :row="row" />
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
