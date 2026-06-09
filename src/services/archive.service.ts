import { api } from './api';
import type { AuditLog, Letter } from '@/types';

export const archiveService = {
  search: (params?: Record<string, string>) =>
    api.get<Letter[]>('/archive/letters', { params }).then((response) => response.data),
  history: (id: string) => api.get<AuditLog[]>(`/archive/letters/${id}/history`).then((response) => response.data),
  download: (id: string, type: 'pdf' | 'docx') =>
    api.get<Blob>(`/archive/letters/${id}/download/${type}`, { responseType: 'blob' }),
};
