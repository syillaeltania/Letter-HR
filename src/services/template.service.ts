import { api } from './api';
import type { LetterTemplate } from '@/types';

export const templateService = {
  list: () => api.get<LetterTemplate[]>('/letter-templates').then((response) => response.data),
  create: (payload: Partial<LetterTemplate>) =>
    api.post<LetterTemplate>('/letter-templates', payload).then((response) => response.data),
  update: (id: string, payload: Partial<LetterTemplate>) =>
    api.patch<LetterTemplate>(`/letter-templates/${id}`, payload).then((response) => response.data),
  version: (id: string, payload: Partial<LetterTemplate>) =>
    api.post<LetterTemplate>(`/letter-templates/${id}/versions`, payload).then((response) => response.data),
  uploadDocx: (id: string, file: File) => {
    const data = new FormData();
    data.append('file', file);
    return api.post<LetterTemplate>(`/letter-templates/${id}/upload-docx`, data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};
