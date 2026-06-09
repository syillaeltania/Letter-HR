import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import { useStorage } from '@vueuse/core';
import { authService, type LoginPayload } from '@/services/auth.service';
import { tokenService } from '@/services/token.service';
import type { User } from '@/types';

export const useAuthStore = defineStore('auth', () => {
  const user = useStorage<User | null>('hr_letter_user', null, localStorage, {
    serializer: {
      read: (value) => (value ? JSON.parse(value) : null),
      write: (value) => JSON.stringify(value),
    },
  });
  const loading = ref(false);

  const isAuthenticated = computed(() => Boolean(user.value && tokenService.getAccessToken()));
  const role = computed(() => user.value?.role);

  async function login(payload: LoginPayload) {
    loading.value = true;
    try {
      const response = await authService.login(payload);
      tokenService.setTokens(response.accessToken, response.refreshToken, response.remember);
      user.value = response.user;
    } finally {
      loading.value = false;
    }
  }

  async function logout() {
    try {
      if (tokenService.getAccessToken()) await authService.logout();
    } finally {
      tokenService.clear();
      user.value = null;
    }
  }

  return { user, role, loading, isAuthenticated, login, logout };
});
