import { defineStore } from 'pinia';
import { templateService } from '@/services/template.service';
import type { LetterTemplate } from '@/types';
import { createResourceState } from './resource.store';

export const useTemplateStore = defineStore('templates', () => {
  const state = createResourceState<LetterTemplate>();
  const fetchTemplates = () => state.run(async () => void (state.items.value = await templateService.list()));
  const saveTemplate = async (payload: Partial<LetterTemplate>) => {
    await state.run(async () => {
      if (payload.id) await templateService.update(payload.id, payload);
      else await templateService.create(payload);
      state.items.value = await templateService.list();
    });
  };
  const uploadDocx = (id: string, file: File) =>
    state.run(async () => {
      await templateService.uploadDocx(id, file);
      state.items.value = await templateService.list();
    });
  return { ...state, fetchTemplates, saveTemplate, uploadDocx };
});
