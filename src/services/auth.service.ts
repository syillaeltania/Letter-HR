import { api } from './api';
import type { User } from '@/types';

export type LoginPayload = {
  email: string;
  password: string;
  remember: boolean;
};

export type LoginResponse = {
  user: User;
  accessToken: string;
  refreshToken: string;
};

export const authService = {
  async login(payload: LoginPayload) {
    const { remember, ...credentials } = payload;
    const { data } = await api.post<LoginResponse>('/auth/login', credentials);
    return { ...data, remember };
  },
  logout() {
    return api.post('/auth/logout');
  },
  changePassword(currentPassword: string, newPassword: string) {
    return api.patch('/auth/change-password', { currentPassword, newPassword });
  },
};
