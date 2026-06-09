import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { tokenService } from './token.service';

type RetryConfig = InternalAxiosRequestConfig & { _retry?: boolean };
type ApiErrorPayload = { message?: string | string[]; statusCode?: number };

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api',
  timeout: 20000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = tokenService.getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryConfig | undefined;
    const refreshToken = tokenService.getRefreshToken();

    if (error.response?.status === 401 && originalRequest && !originalRequest._retry && refreshToken) {
      originalRequest._retry = true;
      try {
        const response = await axios.post(`${api.defaults.baseURL}/auth/refresh`, { refreshToken });
        tokenService.setTokens(response.data.accessToken, response.data.refreshToken, true);
        originalRequest.headers.Authorization = `Bearer ${response.data.accessToken}`;
        return api(originalRequest);
      } catch {
        tokenService.clear();
        window.location.assign('/login');
      }
    }

    if (error.response?.status === 401) {
      tokenService.clear();
      window.location.assign('/login');
    }

    return Promise.reject(error);
  },
);

export function getApiError(error: unknown) {
  if (axios.isAxiosError(error)) {
    const response = error.response?.data as ApiErrorPayload | undefined;
    if (Array.isArray(response?.message)) return response.message.join(', ');
    if (response?.message) return response.message;
    if (error.response?.status === 403) return 'You do not have permission to perform this action.';
    if (error.response?.status === 404) return 'Requested resource was not found.';
    if (error.response?.status === 500) return 'Server error. Please try again later.';
    return error.message;
  }
  return 'Unexpected error occurred';
}
