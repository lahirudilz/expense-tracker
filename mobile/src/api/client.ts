import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { z } from 'zod';
import { env } from '@/lib/env';
import { clearTokens, getAccessToken, getRefreshToken, saveTokens } from '@/lib/tokenStorage';

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

const RefreshPayloadSchema = z.object({
  accessToken: z.string(),
  refreshToken: z.string(),
});

export const apiClient = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 10000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

const refreshClient = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 10000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

let refreshInFlight: Promise<string> | null = null;
let onSessionExpiredHandler: (() => void) | null = null;

export function registerSessionExpiredHandler(handler: () => void): void {
  onSessionExpiredHandler = handler;
}

async function performSingleFlightRefresh(): Promise<string> {
  if (!refreshInFlight) {
    refreshInFlight = (async () => {
      const currentRefresh = await getRefreshToken();
      if (!currentRefresh) {
        throw new Error('Missing refresh token');
      }
      const response = await refreshClient.post('/auth/refresh', {
        refreshToken: currentRefresh,
      });
      const parsed = RefreshPayloadSchema.parse(response.data);
      await saveTokens(parsed.accessToken, parsed.refreshToken);
      return parsed.accessToken;
    })().finally(() => {
      refreshInFlight = null;
    });
  }
  return refreshInFlight;
}

apiClient.interceptors.request.use(async (config) => {
  const token = await getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;
    const status = error.response?.status;
    const url = originalRequest?.url ?? '';

    const isAuthRoute =
      url.includes('/auth/login') ||
      url.includes('/auth/register') ||
      url.includes('/auth/refresh');

    if (status === 401 && originalRequest && !originalRequest._retry && !isAuthRoute) {
      originalRequest._retry = true;
      try {
        const newAccessToken = await performSingleFlightRefresh();
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        await clearTokens();
        onSessionExpiredHandler?.();
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);
