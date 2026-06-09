<script setup lang="ts">
import { ref } from 'vue';
import AppSidebar from '@/components/layout/AppSidebar.vue';
import AppTopbar from '@/components/layout/AppTopbar.vue';
import AppBreadcrumb from '@/components/layout/AppBreadcrumb.vue';
import NotificationPanel from '@/components/layout/NotificationPanel.vue';

const sidebarOpen = ref(false);
</script>

<template>
  <div class="min-h-screen bg-ink-50">
    <AppSidebar :open="sidebarOpen" @close="sidebarOpen = false" />
    <div class="lg:pl-72">
      <AppTopbar @toggle-sidebar="sidebarOpen = true" />
      <main class="px-4 py-5 sm:px-6 lg:px-8">
        <div class="mx-auto max-w-7xl">
          <AppBreadcrumb />
          <NotificationPanel />
          <RouterView />
        </div>
      </main>
    </div>
  </div>
</template>
