import type { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { SECURE_KEYS, secureStorage } from '../storage';
import { endpoints } from './endpoints';

type RetriableConfig = InternalAxiosRequestConfig & { _retry?: boolean; _skipAuthRefresh?: boolean };

let refreshing: Promise<string | null> | null = null;

async function refreshAccessToken(instance: AxiosInstance): Promise<string | null> {
  const refreshToken = await secureStorage.get(SECURE_KEYS.refreshToken);
  if (!refreshToken) {
    return null;
  }
  try {
    const res = await instance.post<{ data: { accessToken: string; refreshToken: string } }>(
      endpoints.auth.refresh,
      { refreshToken },
      { _skipAuthRefresh: true } as RetriableConfig,
    );
    const tokens = res.data.data;
    await secureStorage.set(SECURE_KEYS.accessToken, tokens.accessToken);
    await secureStorage.set(SECURE_KEYS.refreshToken, tokens.refreshToken);
    return tokens.accessToken;
  } catch {
    await secureStorage.remove(SECURE_KEYS.accessToken);
    await secureStorage.remove(SECURE_KEYS.refreshToken);
    return null;
  }
}

// Attaches the bearer token and refreshes once on 401 (Phase 8 auth).
export function attachInterceptors(instance: AxiosInstance): void {
  instance.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
    const token = await secureStorage.get(SECURE_KEYS.accessToken);
    if (token) {
      config.headers.set('Authorization', `Bearer ${token}`);
    }
    return config;
  });

  instance.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
      const original = error.config as RetriableConfig | undefined;
      if (error.response?.status === 401 && original && !original._retry && !original._skipAuthRefresh) {
        original._retry = true;
        if (!refreshing) {
          refreshing = refreshAccessToken(instance).finally(() => {
            refreshing = null;
          });
        }
        const newToken = await refreshing;
        if (newToken) {
          original.headers.set('Authorization', `Bearer ${newToken}`);
          return instance.request(original);
        }
      }
      return Promise.reject(error);
    },
  );
}
