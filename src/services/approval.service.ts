import { api } from './api';

export const approvalService = {
  submit: (letterId: string, approverId: string) => api.post(`/approvals/submit/${letterId}`, { approverId }),
  approve: (letterId: string, notes?: string) => api.post(`/approvals/${letterId}/approve`, { notes }),
  reject: (letterId: string, notes?: string) => api.post(`/approvals/${letterId}/reject`, { notes }),
  revision: (letterId: string, notes?: string) => api.post(`/approvals/${letterId}/revision`, { notes }),
};
