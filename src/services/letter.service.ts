import { api } from './api';
import { archiveService } from './archive.service';
import type { Letter } from '@/types';

export const letterService = {
  list: (params?: Record<string, string>) =>
    api.get<Letter[]>('/letters', { params }).then((response) => response.data),
  create: (payload: Partial<Letter>) => api.post<Letter>('/letters', payload).then((response) => response.data),
  update: (id: string, payload: Partial<Letter>) =>
    api.patch<Letter>(`/letters/${id}`, payload).then((response) => response.data),
  preview: (id: string) => api.get<{ content: string }>(`/letters/${id}/preview`).then((response) => response.data),
  previewPdf: (id: string) => api.get<Blob>(`/letters/${id}/preview/pdf`, { responseType: 'blob' }),
  previewDraftPdf: (payload: Partial<Letter>) =>
    api.post<Blob>('/letters/preview/pdf', payload, { responseType: 'blob' }),
  previewNumber: (payload: Partial<Letter>) =>
    api.post<Record<string, unknown>>('/letters/preview/number', payload).then((response) => response.data),
  nextSequence: (params: { categoryId: string; letterTypeId?: string; letterDate: string }) =>
    api
      .get<{
        categoryId: string;
        letterTypeId: string | null;
        letterDate: string;
        month: number;
        romanMonth: string;
        year: number;
        nextSequence: number;
        displaySequence: string;
        typeCode: string;
        previewLetterNumber: string;
      }>('/letter-numbering/next-sequence', { params })
      .then((response) => response.data),
  validateSequence: (payload: {
    categoryId: string;
    letterTypeId?: string;
    letterDate: string;
    sequenceNumber: string | number;
  }) =>
    api
      .post<{ valid: boolean; displaySequence: string; letterNumber: string }>(
        '/letter-numbering/validate-sequence',
        payload,
      )
      .then((response) => response.data),
  generatePdf: (id: string) => api.post<Letter>(`/letters/${id}/generate/pdf`).then((response) => response.data),
  generateDocx: (id: string) => api.post<Letter>(`/letters/${id}/generate/docx`).then((response) => response.data),
  generateAndDownloadPdf: async (id: string) => {
    let letter = await api.post<Letter>(`/letters/${id}/generate/pdf`).then((res) => res.data);
    
    while (letter.pdfStatus === 'PROCESSING' || letter.pdfStatus === 'PENDING') {
      await new Promise((resolve) => setTimeout(resolve, 3000));
      letter = await api.get<Letter>(`/letters/${id}`).then((res) => res.data);
    }
    
    if (letter.pdfStatus === 'FAILED') throw new Error('PDF Generation failed. Please try again later.');
    
    return archiveService.download(id, 'pdf');
  },
  generateAndDownloadDocx: async (id: string) => {
    await api.post<Letter>(`/letters/${id}/generate/docx`);
    return archiveService.download(id, 'docx');
  },
  publish: (id: string) => api.post<Letter>(`/letters/${id}/publish`).then((response) => response.data),
  deleteDraft: (id: string) => api.delete(`/letters/${id}`),
};
