import { api } from './api';
import type { AuditLog } from '@/types';

export const auditService = {
  list: () => api.get<AuditLog[]>('/audit-logs').then((response) => response.data),
};
