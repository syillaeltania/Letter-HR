import { defineStore } from 'pinia';
import { letterService } from '@/services/letter.service';
import type { Letter } from '@/types';
import { createResourceState } from './resource.store';

export const useLetterStore = defineStore('letters', () => {
  const state = createResourceState<Letter>();
  const fetchLetters = (params?: Record<string, string>) =>
    state.run(async () => void (state.items.value = await letterService.list(params)));
  const createLetter = async (payload: Partial<Letter>) => letterService.create(payload);
  const previewLetter = (id: string) => letterService.preview(id);
  const previewPdf = (id: string) => letterService.previewPdf(id);
  const previewDraftPdf = (payload: Partial<Letter>) => letterService.previewDraftPdf(payload);
  const previewNumber = (payload: Partial<Letter>) => letterService.previewNumber(payload);
  const nextSequence = (params: { categoryId: string; letterTypeId?: string; letterDate: string }) =>
    letterService.nextSequence(params);
  const validateSequence = (payload: {
    categoryId: string;
    letterTypeId?: string;
    letterDate: string;
    sequenceNumber: string | number;
  }) => letterService.validateSequence(payload);
  const generatePdf = async (id: string) => {
    await letterService.generatePdf(id);
    await fetchLetters();
  };
  const generateDocx = async (id: string) => {
    await letterService.generateDocx(id);
    await fetchLetters();
  };
  const publish = async (id: string) => {
    await letterService.publish(id);
    await fetchLetters();
  };
  const generateAndDownloadPdf = async (id: string) => {
    const response = await letterService.generateAndDownloadPdf(id);
    await fetchLetters();
    return response;
  };
  const generateAndDownloadDocx = async (id: string) => {
    const response = await letterService.generateAndDownloadDocx(id);
    await fetchLetters();
    return response;
  };
  return {
    ...state,
    fetchLetters,
    createLetter,
    previewLetter,
    previewPdf,
    previewDraftPdf,
    previewNumber,
    nextSequence,
    validateSequence,
    generatePdf,
    generateDocx,
    generateAndDownloadPdf,
    generateAndDownloadDocx,
    publish,
  };
});
