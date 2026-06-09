import { computed } from 'vue';
import { defineStore } from 'pinia';
import { approvalService } from '@/services/approval.service';
import { useLetterStore } from './letter.store';

export const useApprovalStore = defineStore('approvals', () => {
  const letters = useLetterStore();
  const pending = computed(() => letters.items.filter((letter) => letter.status === 'REVIEW'));
  const fetchPending = () => letters.fetchLetters({ status: 'REVIEW' });
  const approve = (letterId: string, notes?: string) => approvalService.approve(letterId, notes);
  const reject = (letterId: string, notes?: string) => approvalService.reject(letterId, notes);
  const revision = (letterId: string, notes?: string) => approvalService.revision(letterId, notes);
  return { pending, fetchPending, approve, reject, revision };
});
