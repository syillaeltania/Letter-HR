import { defineStore } from 'pinia';
import { auditService } from '@/services/audit.service';
import type { AuditLog } from '@/types';
import { createResourceState } from './resource.store';

export const useAuditStore = defineStore('audit', () => {
  const state = createResourceState<AuditLog>();
  const fetchLogs = () => state.run(async () => void (state.items.value = await auditService.list()));
  return { ...state, fetchLogs };
});
