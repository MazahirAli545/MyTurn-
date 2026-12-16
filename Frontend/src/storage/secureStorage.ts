import { MMKV } from 'react-native-mmkv';

// Secure storage abstraction for secrets (tokens). All secret access goes
// through this adapter only.
export interface SecureStorage {
  set(key: string, value: string): Promise<void>;
  get(key: string): Promise<string | null>;
  remove(key: string): Promise<void>;
  clear(): Promise<void>;
}

export const SECURE_KEYS = {
  accessToken: 'auth.access_token',
  refreshToken: 'auth.refresh_token',
} as const;

// Encrypted MMKV instance. The encryption key protects the on-device store;
// in production it should be sourced from the platform keychain rather than the
// bundle. MMKV is synchronous; the async interface wraps it for a uniform API.
const store = new MMKV({ id: 'myturn.secure', encryptionKey: process.env.MMKV_SECRET ?? 'myturn.secure.key' });

export const secureStorage: SecureStorage = {
  set: (key, value) => {
    store.set(key, value);
    return Promise.resolve();
  },
  get: (key) => Promise.resolve(store.getString(key) ?? null),
  remove: (key) => {
    store.delete(key);
    return Promise.resolve();
  },
  clear: () => {
    store.clearAll();
    return Promise.resolve();
  },
};
