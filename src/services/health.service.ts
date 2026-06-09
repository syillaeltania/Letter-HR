import { api } from './api';

export type HealthResponse = {
  status: 'ok';
  service: 'letter-generator-backend';
};

export const healthService = {
  check: () => api.get<HealthResponse>('/health').then((response) => response.data),
};
