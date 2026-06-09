import { api } from './api';
import type { OutgoingLetterNumbersResponse, OutgoingLetterNumbersSummary } from '@/types';

export type OutgoingLetterNumberFilters = {
  year?: string;
  month?: string;
  categoryId?: string;
  letterTypeId?: string;
  letterType?: string;
  status?: string;
  createdBy?: string;
  search?: string;
  sortBy?: string;
  sortOrder?: string;
  page?: number;
  limit?: number;
};

export const outgoingLetterNumberService = {
  getOutgoingLetterNumbers: (params?: OutgoingLetterNumberFilters) =>
    api.get<OutgoingLetterNumbersResponse>('/outgoing-letter-numbers', { params }).then((response) => response.data),
  getSummary: (params?: Pick<OutgoingLetterNumberFilters, 'year' | 'month'>) =>
    api.get<OutgoingLetterNumbersSummary>('/outgoing-letter-numbers/summary', { params }).then((response) => response.data),
  exportExcel: (params?: OutgoingLetterNumberFilters) =>
    api.get<Blob>('/outgoing-letter-numbers/export', { params, responseType: 'blob' }),
};
