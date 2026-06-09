<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import DataTable from '@/components/ui/DataTable.vue';
import StatusBadge from '@/components/ui/StatusBadge.vue';
import { useUserStore } from '@/stores/user.store';
import type { User, UserRole, UserStatus } from '@/types';
import { roleLabels } from '@/utils/rbac';

const users = useUserStore();
const editing = ref<User | null>(null);
const form = reactive({ name: '', email: '', password: '', role: 'STAFF_HR' as UserRole, status: 'ACTIVE' as UserStatus });

onMounted(users.fetchUsers);

function edit(user: User) {
  editing.value = user;
  Object.assign(form, { name: user.name, email: user.email, password: '', role: user.role, status: user.status });
}

async function save() {
  const { status, ...payload } = form;
  await users.saveUser({ id: editing.value?.id, ...payload });
  if (editing.value && editing.value.status !== status) {
    await users.updateStatus(editing.value.id, status);
  }
  editing.value = null;
  Object.assign(form, { name: '', email: '', password: '', role: 'STAFF_HR', status: 'ACTIVE' });
}
</script>

<template>
  <div class="grid gap-5 xl:grid-cols-[1fr_360px]">
    <DataTable
      :columns="[
        { key: 'name', label: 'Name' },
        { key: 'email', label: 'Email' },
        { key: 'role', label: 'Role' },
        { key: 'status', label: 'Status' },
      ]"
      :rows="users.items"
      :loading="users.loading"
    >
      <template #cell-role="{ value }">{{ roleLabels[value as UserRole] }}</template>
      <template #cell-status="{ value }"><StatusBadge :status="String(value)" /></template>
      <template #actions="{ row }">
        <button class="btn-secondary h-8 px-3" type="button" @click="edit(row as User)">Edit</button>
      </template>
    </DataTable>
    <form class="surface rounded-lg p-5" @submit.prevent="save">
      <h2 class="text-base font-semibold text-ink-900">{{ editing ? 'Edit User' : 'Create User' }}</h2>
      <label class="mt-4 block"><span class="text-sm font-medium">Name</span><input v-model="form.name" class="field mt-1" required /></label>
      <label class="mt-4 block"><span class="text-sm font-medium">Email</span><input v-model="form.email" class="field mt-1" type="email" required /></label>
      <label class="mt-4 block"><span class="text-sm font-medium">Password</span><input v-model="form.password" class="field mt-1" type="password" :required="!editing" /></label>
      <label class="mt-4 block">
        <span class="text-sm font-medium">Role</span>
        <select v-model="form.role" class="field mt-1">
          <option v-for="(label, role) in roleLabels" :key="role" :value="role">{{ label }}</option>
        </select>
      </label>
      <label v-if="editing" class="mt-4 block">
        <span class="text-sm font-medium">Status</span>
        <select v-model="form.status" class="field mt-1">
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
        </select>
      </label>
      <button class="btn-primary mt-5 w-full" type="submit">Save user</button>
    </form>
  </div>
</template>
