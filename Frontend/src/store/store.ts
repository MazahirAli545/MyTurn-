import { configureStore } from '@reduxjs/toolkit';
import { persistReducer, persistStore } from 'redux-persist';
import { rootReducer } from './rootReducer';
import { persistStorage } from '../storage/localStorage';

// Persist only client preferences; never persist tokens or server data.
const persistConfig = {
  key: 'myturn-root',
  version: 1,
  storage: persistStorage,
  whitelist: ['preferences'],
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: { ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'] },
    }),
});

export const persistor = persistStore(store);
export type AppDispatch = typeof store.dispatch;
