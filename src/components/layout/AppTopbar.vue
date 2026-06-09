<script setup lang="ts">
import { Bars3Icon, BellIcon, ArrowRightOnRectangleIcon } from '@heroicons/vue/24/outline';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth.store';
import { roleLabels } from '@/utils/rbac';

defineEmits<{ 'toggle-sidebar': [] }>();
const auth = useAuthStore();
const router = useRouter();

async function logout() {
  await auth.logout();
  await router.push('/login');
}
</script>

<template>
  <header class="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-ink-100 bg-white px-4 sm:px-6 lg:px-8">
    <button class="icon-btn lg:hidden" type="button" @click="$emit('toggle-sidebar')">
      <Bars3Icon class="h-5 w-5" />
    </button>
    <div class="hidden sm:block">
      <p class="text-sm font-semibold text-ink-900">HR Letter Management</p>
      <p class="text-xs text-ink-500">Operational workspace</p>
    </div>
    <div class="flex items-center gap-3">
      <button class="icon-btn" type="button">
        <BellIcon class="h-5 w-5" />
      </button>
      <div class="hidden text-right sm:block">
        <p class="text-sm font-semibold text-ink-900">{{ auth.user?.name }}</p>
        <p class="text-xs text-ink-500">{{ auth.role ? roleLabels[auth.role] : '' }}</p>
      </div>
      <button class="icon-btn" type="button" @click="logout">
        <ArrowRightOnRectangleIcon class="h-5 w-5" />
      </button>
    </div>
  </header>
</template>
