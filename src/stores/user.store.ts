import { defineStore } from 'pinia';
import { ref } from 'vue';
import { userService } from '@/services/user.service';
import type { User } from '@/types';
import { createResourceState } from './resource.store';

export const useUserStore = defineStore('users', () => {
  const state = createResourceState<User>();
  const approvers = ref<User[]>([]);
  const fetchUsers = () => state.run(async () => void (state.items.value = await userService.list()));
  const fetchApprovers = () =>
    state.run(async () => {
      approvers.value = await userService.approvers();
    });
  const saveUser = async (payload: Partial<User> & { password?: string }) => {
    await state.run(async () => {
      if (payload.id) await userService.update(payload.id, payload);
      else await userService.create(payload as Partial<User> & { password: string });
      state.items.value = await userService.list();
    });
  };
  const updateStatus = async (id: string, status: User['status']) => {
    await state.run(async () => {
      await userService.updateStatus(id, status);
      state.items.value = await userService.list();
    });
  };
  const removeUser = async (id: string) => {
    await state.run(async () => {
      await userService.remove(id);
      state.items.value = await userService.list();
    });
  };
  return { ...state, approvers, fetchUsers, fetchApprovers, saveUser, updateStatus, removeUser };
});
