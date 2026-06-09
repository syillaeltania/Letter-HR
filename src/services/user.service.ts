import { api } from './api';
import type { User, UserStatus } from '@/types';

export const userService = {
  list: () => api.get<User[]>('/users').then((response) => response.data),
  approvers: () => api.get<User[]>('/users/approvers').then((response) => response.data),
  create: (payload: Partial<User> & { password: string }) =>
    api.post<User>('/users', payload).then((response) => response.data),
  update: (id: string, payload: Partial<User>) =>
    api.patch<User>(`/users/${id}`, payload).then((response) => response.data),
  updateStatus: (id: string, status: UserStatus) =>
    api.patch<User>(`/users/${id}/status`, { status }).then((response) => response.data),
  remove: (id: string) => api.delete(`/users/${id}`),
};
