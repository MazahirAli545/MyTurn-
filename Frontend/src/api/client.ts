import axios, { type AxiosInstance } from 'axios';
import { config } from '../config/env';
import { attachInterceptors } from './interceptors';

// Shared API client (Axios). Foundation only: base URL, JSON, and interceptor
// hooks for auth, refresh, and error mapping. No requests are implemented yet.
export function createApiClient(): AxiosInstance {
  const instance = axios.create({
    baseURL: config.apiBaseUrl,
    timeout: 15000,
    headers: { 'Content-Type': 'application/json' },
  });
  attachInterceptors(instance);
  return instance;
}

export const apiClient = createApiClient();
