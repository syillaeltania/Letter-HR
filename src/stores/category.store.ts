import { defineStore } from 'pinia';
import { categoryService } from '@/services/category.service';
import type { LetterCategory, LetterType } from '@/types';
import { createResourceState } from './resource.store';

export const useCategoryStore = defineStore('categories', () => {
  const state = createResourceState<LetterCategory>();
  const fetchCategories = () => state.run(async () => void (state.items.value = await categoryService.list()));
  const saveCategory = async (payload: Partial<LetterCategory>) => {
    await state.run(async () => {
      if (payload.id) await categoryService.update(payload.id, payload);
      else await categoryService.create(payload);
      state.items.value = await categoryService.list();
    });
  };
  const removeCategory = async (id: string) => {
    await state.run(async () => {
      await categoryService.remove(id);
      state.items.value = await categoryService.list();
    });
  };
  const saveType = async (categoryId: string, payload: Partial<LetterType>) => {
    await state.run(async () => {
      if (payload.id) await categoryService.updateType(categoryId, payload.id, payload);
      else await categoryService.createType(categoryId, payload);
      state.items.value = await categoryService.list();
    });
  };
  const removeType = async (categoryId: string, typeId: string) => {
    await state.run(async () => {
      await categoryService.removeType(categoryId, typeId);
      state.items.value = await categoryService.list();
    });
  };
  return { ...state, fetchCategories, saveCategory, removeCategory, saveType, removeType };
});
