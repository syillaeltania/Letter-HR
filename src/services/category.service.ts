import { api } from './api';
import type { LetterCategory, LetterType } from '@/types';

export const categoryService = {
  list: () => api.get<LetterCategory[]>('/letter-categories').then((response) => response.data),
  create: (payload: Partial<LetterCategory>) =>
    api.post<LetterCategory>('/letter-categories', payload).then((response) => response.data),
  update: (id: string, payload: Partial<LetterCategory>) =>
    api.patch<LetterCategory>(`/letter-categories/${id}`, payload).then((response) => response.data),
  remove: (id: string) => api.delete(`/letter-categories/${id}`),
  listTypes: (categoryId: string) =>
    api.get<LetterType[]>(`/letter-categories/${categoryId}/types`).then((response) => response.data),
  createType: (categoryId: string, payload: Partial<LetterType>) =>
    api.post<LetterType>(`/letter-categories/${categoryId}/types`, payload).then((response) => response.data),
  updateType: (categoryId: string, typeId: string, payload: Partial<LetterType>) =>
    api.patch<LetterType>(`/letter-categories/${categoryId}/types/${typeId}`, payload).then((response) => response.data),
  removeType: (categoryId: string, typeId: string) =>
    api.delete(`/letter-categories/${categoryId}/types/${typeId}`),
};
