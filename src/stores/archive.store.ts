import { defineStore } from 'pinia';
import { archiveService } from '@/services/archive.service';
import type { Letter } from '@/types';
import { createResourceState } from './resource.store';

export const useArchiveStore = defineStore('archive', () => {
  const state = createResourceState<Letter>();
  const search = (params?: Record<string, string>) =>
    state.run(async () => void (state.items.value = await archiveService.search(params)));
  return { ...state, search };
});
