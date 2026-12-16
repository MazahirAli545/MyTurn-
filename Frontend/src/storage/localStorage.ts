import type { Storage } from 'redux-persist';
import { MMKV } from 'react-native-mmkv';

// Local (non-sensitive) storage backed by MMKV, exposed through the redux-persist
// Storage interface. MMKV is synchronous; the interface returns resolved promises.
const store = new MMKV({ id: 'myturn.app' });

export const persistStorage: Storage = {
  setItem: (key, value) => {
    store.set(key, value as string);
    return Promise.resolve(true);
  },
  getItem: (key) => Promise.resolve(store.getString(key) ?? null),
  removeItem: (key) => {
    store.delete(key);
    return Promise.resolve();
  },
};
