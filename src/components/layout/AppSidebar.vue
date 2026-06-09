<script setup lang="ts">
import { computed } from 'vue';
import { RouterLink } from 'vue-router';
import {
  ArchiveBoxIcon,
  ChartBarSquareIcon,
  CheckBadgeIcon,
  ClipboardDocumentListIcon,
  DocumentDuplicateIcon,
  DocumentTextIcon,
  FolderIcon,
  ShieldCheckIcon,
  UsersIcon,
  XMarkIcon,
} from '@heroicons/vue/24/outline';
import { useAuthStore } from '@/stores/auth.store';
import { canAccess, routePermissions } from '@/utils/rbac';

defineProps<{ open: boolean }>();
defineEmits<{ close: [] }>();

const auth = useAuthStore();
const navigation = computed(() =>
  [
    { name: 'Dashboard', to: '/dashboard', icon: ChartBarSquareIcon, roles: routePermissions.dashboard },
    { name: 'Users', to: '/users', icon: UsersIcon, roles: routePermissions.users },
    { name: 'Categories', to: '/categories', icon: FolderIcon, roles: routePermissions.categories },
    { name: 'Templates', to: '/templates', icon: DocumentDuplicateIcon, roles: routePermissions.templates },
    { name: 'Letters', to: '/letters', icon: ClipboardDocumentListIcon, roles: routePermissions.letters },
    { name: 'Nomor Surat', to: '/outgoing-letter-numbers', icon: DocumentTextIcon, roles: routePermissions.outgoingLetterNumbers },
    { name: 'Approvals', to: '/approvals', icon: CheckBadgeIcon, roles: routePermissions.approvals },
    { name: 'Archive', to: '/archive', icon: ArchiveBoxIcon, roles: routePermissions.archive },
    { name: 'Audit Log', to: '/audit', icon: ShieldCheckIcon, roles: routePermissions.audit },
  ].filter((item) => canAccess(auth.role, item.roles)),
);
</script>

<template>
  <div v-if="open" class="fixed inset-0 z-40 bg-ink-900/40 lg:hidden" @click="$emit('close')" />
  <aside
    class="fixed inset-y-0 left-0 z-50 w-72 transform border-r border-ink-100 bg-white transition lg:translate-x-0"
    :class="open ? 'translate-x-0' : '-translate-x-full'"
  >
    <div class="flex h-16 items-center justify-between border-b border-ink-100 px-5">
      <div>
        <p class="text-sm font-semibold text-brand-700">HR Letter</p>
        <p class="text-xs text-ink-500">Management System</p>
      </div>
      <button class="icon-btn lg:hidden" type="button" @click="$emit('close')">
        <XMarkIcon class="h-5 w-5" />
      </button>
    </div>
    <nav class="space-y-1 p-3">
      <RouterLink
        v-for="item in navigation"
        :key="item.to"
        :to="item.to"
        class="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-ink-700 hover:bg-ink-50"
        active-class="bg-brand-50 text-brand-700"
      >
        <component :is="item.icon" class="h-5 w-5" />
        {{ item.name }}
      </RouterLink>
    </nav>
  </aside>
</template>
